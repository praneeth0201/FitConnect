import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "../components/common/Icons";
import useAuth from "../hooks/useAuth";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorMessage from "../components/common/ErrorMessage";

const validatePassword = (pw) => {
  const errors = [];
  if (pw.length < 8)              errors.push("At least 8 characters");
  if (!/[A-Z]/.test(pw))          errors.push("At least one uppercase letter");
  if (!/[0-9]/.test(pw))          errors.push("At least one number");
  return errors;
};

// Password strength bar — light palette
const StrengthBar = ({ password }) => {
  const errs = validatePassword(password);
  const strength = password.length === 0 ? 0 : 3 - errs.length;
  const trackColors  = ["bg-[#E8E6E0]", "bg-fcdanger", "bg-fcwarning", "bg-fcsuccess"];
  const textColors   = ["text-fcmuted", "text-fcdanger", "text-fcwarning", "text-fcsuccess"];
  const labels       = ["", "Weak", "Fair", "Strong"];

  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1.5">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${
              strength >= i ? trackColors[strength] : "bg-[#E8E6E0]"
            }`}
          />
        ))}
      </div>
      {password.length > 0 && (
        <p className={`text-xs font-semibold ${textColors[strength]}`}>
          {labels[strength]} password
        </p>
      )}
    </div>
  );
};

const RegisterPage = () => {
  const { register, isLoading, error } = useAuth();
  const navigate = useNavigate();

  const [name,      setName]      = useState("");
  const [email,     setEmail]     = useState("");
  const [password,  setPassword]  = useState("");
  const [confirm,   setConfirm]   = useState("");
  const [showPw,    setShowPw]    = useState(false);
  const [clientErr, setClientErr] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setClientErr("");

    const pwErrors = validatePassword(password);
    if (pwErrors.length > 0) { setClientErr(pwErrors[0]); return; }
    if (password !== confirm)  { setClientErr("Passwords do not match."); return; }

    const result = await register(name, email, password);
    if (result.success) navigate("/setup", { replace: true });
  };

  const displayError = clientErr || error;

  const passwordsMatch   = confirm && confirm === password;
  const passwordsMismatch = confirm && confirm !== password;

  return (
    <div className="min-h-screen bg-gradient-warm flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-1/4 left-10 w-80 h-80 blob blob-sage animate-float" />
      <div className="absolute bottom-1/4 right-10 w-96 h-96 blob blob-coral animate-float-delayed" />
      <div className="absolute -top-16 right-1/3 w-72 h-72 blob blob-amber animate-float-slow" />

      <div className="relative w-full max-w-md animate-slide-up z-10">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-primary shadow-button mb-5">
            <span className="text-white font-black text-2xl">FC</span>
          </div>
          <h1
            className="text-4xl font-black text-fctext tracking-tight"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Create your account
          </h1>
          <p className="text-fcmuted mt-2 text-sm font-medium">
            Join thousands finding their perfect fitness buddy
          </p>
        </div>

        {/* Card */}
        <div className="card p-8">
          <ErrorMessage message={displayError} />

          <form id="register-form" onSubmit={handleSubmit} className="space-y-5 mt-2">
            {/* Name */}
            <div>
              <label htmlFor="register-name" className="block text-sm font-semibold text-fcmuted2 mb-1.5">
                Full name
              </label>
              <input
                id="register-name"
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Johnson"
                className="input-field"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="register-email" className="block text-sm font-semibold text-fcmuted2 mb-1.5">
                Email address
              </label>
              <input
                id="register-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="register-password" className="block text-sm font-semibold text-fcmuted2 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPw ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars, 1 uppercase, 1 number"
                  className="input-field pr-11"
                />
                <button
                  type="button"
                  id="register-toggle-pw-btn"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-fcmuted hover:text-fcprimary transition-colors p-0.5"
                  aria-label="Toggle password visibility"
                >
                  {showPw
                    ? <EyeOff className="w-4 h-4" strokeWidth={2} />
                    : <Eye    className="w-4 h-4" strokeWidth={2} />
                  }
                </button>
              </div>
              <StrengthBar password={password} />
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="register-confirm" className="block text-sm font-semibold text-fcmuted2 mb-1.5">
                Confirm password
              </label>
              <input
                id="register-confirm"
                type={showPw ? "text" : "password"}
                required
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="••••••••"
                className={`input-field ${
                  passwordsMismatch
                    ? "border-fcdanger focus:border-fcdanger focus:shadow-[0_0_0_3px_rgba(214,87,69,0.15)]"
                    : passwordsMatch
                    ? "border-fcsuccess focus:border-fcsuccess focus:shadow-[0_0_0_3px_rgba(76,175,132,0.15)]"
                    : ""
                }`}
              />
              {/* Text-only match indicators — no icons */}
              {passwordsMismatch && (
                <p className="text-xs text-fcdanger mt-1.5 font-semibold">
                  Passwords don't match
                </p>
              )}
              {passwordsMatch && (
                <p className="text-xs text-fcsuccess mt-1.5 font-semibold">
                  Passwords match
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              id="register-submit-btn"
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full flex items-center justify-center gap-2 mt-1"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span>Creating account…</span>
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-fcborder" />
            <span className="text-xs text-fcmuted uppercase tracking-widest font-semibold">or</span>
            <div className="flex-1 h-px bg-fcborder" />
          </div>

          {/* Google */}
          <a
            id="google-register-btn"
            href="http://localhost:8080/oauth2/authorization/google"
            className="flex items-center justify-center gap-3 w-full py-3 px-4 bg-fcsurface hover:bg-fcsurface2 border border-fcborder hover:border-fcborder2 text-fctext font-semibold rounded-2xl transition-all duration-200 shadow-card hover:shadow-card-hover"
          >
            <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Sign up with Google
          </a>

          <p className="text-center text-sm text-fcmuted mt-6">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-fcprimary hover:text-[#C8503A] font-semibold transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
