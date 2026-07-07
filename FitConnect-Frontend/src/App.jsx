import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import useAuthStore from "./store/authStore";

import LoginPage          from "./pages/LoginPage";
import RegisterPage       from "./pages/RegisterPage";
import OAuth2CallbackPage from "./pages/OAuth2CallbackPage";
import ProfileSetupPage   from "./pages/ProfileSetupPage";
import DashboardPage      from "./pages/DashboardPage";
import MatchFeedPage      from "./pages/MatchFeedPage";
import IncomingRequestsPage from "./pages/IncomingRequestsPage";
import AcceptedBuddiesPage  from "./pages/AcceptedBuddiesPage";
import ProfilePage          from "./pages/ProfilePage";
import MyPlansPage          from "./pages/MyPlansPage";
import ChatPage             from "./pages/ChatPage";
import ProtectedRoute       from "./components/common/ProtectedRoute";
import Layout               from "./components/layout/Layout";

// Root redirect: sends authenticated users to /dashboard, others to /login
const RootRedirect = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />;
};

// Placeholder screen — light themed
const ComingSoonPage = ({ label }) => (
  <Layout>
    <div className="flex flex-col items-center justify-center py-32 text-center page-enter">
      <div className="w-20 h-20 rounded-3xl bg-gradient-primary flex items-center justify-center text-white text-3xl font-black mb-8 shadow-button animate-bounce-subtle">
        FC
      </div>
      <h2
        className="text-4xl font-black text-fctext mb-3"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {label}
      </h2>
      <p className="text-fcmuted text-base font-medium max-w-xs leading-relaxed">
        This feature is coming soon. Stay tuned — it's going to be great.
      </p>
      <div className="mt-8 w-16 h-1 bg-gradient-primary rounded-full" />
    </div>
  </Layout>
);


const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* ── Public routes ──────────────────────────── */}
        <Route path="/login"           element={<LoginPage />} />
        <Route path="/register"        element={<RegisterPage />} />
        <Route path="/oauth2/callback" element={<OAuth2CallbackPage />} />

        {/* ── Protected routes ───────────────────────── */}
        <Route
          path="/setup"
          element={
            <ProtectedRoute>
              <ProfileSetupPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/matches"
          element={
            <ProtectedRoute>
              <MatchFeedPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/matches/requests"
          element={
            <ProtectedRoute>
              <IncomingRequestsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/matches/buddies"
          element={
            <ProtectedRoute>
              <AcceptedBuddiesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/:userId"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat/:matchId"
          element={
            <ProtectedRoute>
              <ChatPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/plans"
          element={
            <ProtectedRoute>
              <MyPlansPage />
            </ProtectedRoute>
          }
        />

        {/* ── Root redirect ──────────────────────────── */}
        <Route path="/" element={<RootRedirect />} />

        {/* ── 404 fallback ──────────────────────────── */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;

