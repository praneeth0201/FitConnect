import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import * as profileApi from "../../api/profileApi";
import LoadingSpinner from "./LoadingSpinner";

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasHydrated     = useAuthStore((s) => s.hasHydrated);
  const isProfileCompleteStore = useAuthStore((s) => s.isProfileComplete);
  const setProfileCompleteStore = useAuthStore((s) => s.setProfileComplete);
  const location = useLocation();

  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // Don't do anything until the persist store has rehydrated from localStorage.
    // Without this guard, on page refresh isAuthenticated reads as false (initial
    // state) before localStorage is loaded → immediate redirect to /login → 401.
    if (!hasHydrated) return;

    if (!isAuthenticated) {
      setChecking(false);
      return;
    }

    if (isProfileCompleteStore !== null) {
      setChecking(false);
      return;
    }

    let cancelled = false;
    profileApi
      .isProfileComplete()
      .then(({ data }) => {
        if (!cancelled) setProfileCompleteStore(Boolean(data?.complete ?? data));
      })
      .catch(() => {
        // If the API fails, assume incomplete so user gets redirected to setup
        if (!cancelled) setProfileCompleteStore(false);
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, hasHydrated, isProfileCompleteStore, setProfileCompleteStore]);

  // Still rehydrating from localStorage — show spinner, never redirect yet
  if (!hasHydrated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (checking) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isProfileCompleteStore === false && location.pathname !== "/setup") {
    return <Navigate to="/setup" replace />;
  }

  return children;
};

export default ProtectedRoute;
