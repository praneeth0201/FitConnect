import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import useAuthStore from "../store/authStore";
import * as authApi from "../api/authApi";
import * as profileApi from "../api/profileApi";
import LoadingSpinner from "../components/common/LoadingSpinner";

const OAuth2CallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setTokens, setUser } = useAuthStore();

  useEffect(() => {
    const token        = searchParams.get("token");
    const refreshToken = searchParams.get("refreshToken");

    if (!token) {
      navigate("/login?error=oauth_failed", { replace: true });
      return;
    }

    const processCallback = async () => {
      try {
        setTokens(token, refreshToken);

        const { data: user } = await authApi.getMe();
        setUser(user);

        const { data: statusData } = await profileApi.isProfileComplete();
        const complete = Boolean(statusData?.complete ?? statusData);

        navigate(complete ? "/dashboard" : "/setup", { replace: true });
      } catch {
        navigate("/login?error=oauth_failed", { replace: true });
      }
    };

    processCallback();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-6">
      <div className="w-16 h-16 rounded-2xl bg-coral flex items-center justify-center shadow-sm shadow-coral/30">
        <span className="text-white font-bold text-2xl">FC</span>
      </div>
      <LoadingSpinner size="lg" />
      <div className="text-center">
        <p className="text-lg font-semibold text-navy">Signing you in…</p>
        <p className="text-sm text-muted mt-1">
          Setting up your FitConnect account
        </p>
      </div>
    </div>
  );
};

export default OAuth2CallbackPage;
