import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import useMatchStore from "../../store/matchStore";
import NotificationBell from "../notifications/NotificationBell";
import * as matchApi from "../../api/matchApi";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const location = useLocation();

  const matchCount = useMatchStore((s) => s.matches.length);
  const [incomingCount, setIncomingCount] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      matchApi.getIncomingRequests()
        .then((res) => setIncomingCount(res.data?.length || 0))
        .catch((err) => console.error("Failed to fetch incoming request count", err));
    }
  }, [isAuthenticated]);

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  // Deterministic avatar color from name
  const AVATAR_COLORS = [
    'from-pink-400 to-rose-400',
    'from-violet-400 to-purple-400',
    'from-blue-400 to-indigo-400',
    'from-emerald-400 to-teal-400',
    'from-amber-400 to-orange-400',
    'from-cyan-400 to-sky-400',
  ];
  const avatarColor = user?.name
    ? AVATAR_COLORS[[...user.name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length]
    : "from-indigo-400 to-violet-400";

  const NAV_LINKS = [
    { to: "/dashboard",       label: "Dashboard" },
    { to: "/plans",           label: "My Plans" },
    { to: "/matches",         label: "Find Buddies", badge: matchCount > 0 ? matchCount : null, incomingBadge: incomingCount > 0 ? incomingCount : null },
    { to: "/matches/buddies", label: "My Buddies" },
  ];

  const isActive = (to) =>
    to === "/matches"
      ? location.pathname === "/matches"
      : location.pathname === to;

  return (
    <>
      <nav className="sticky top-0 z-50 bg-fcsurface/90 backdrop-blur-md border-b border-fcborder shadow-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-bold text-sm shadow-glow-sm group-hover:shadow-[0_2px_16px_rgba(232,113,90,0.35)] transition-all duration-300">
                FC
              </div>
              <span className="font-extrabold text-lg tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
                <span className="text-fcprimary">Fit</span>
                <span className="text-fctext">Connect</span>
              </span>
            </Link>

            {/* Desktop nav links */}
            {isAuthenticated && (
              <div className="hidden md:flex items-center gap-1">
                {NAV_LINKS.map(({ to, label, badge, incomingBadge }) => {
                  const active = isActive(to);
                  return (
                    <Link
                      key={to}
                      to={to}
                      className={`relative flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                        active
                          ? "text-fcprimary font-semibold bg-[rgba(232,113,90,0.08)]"
                          : "text-fcmuted2 hover:text-fctext hover:bg-fcsurface2"
                      }`}
                    >
                      {label}
                      {incomingBadge && (
                        <span className="bg-red-500 text-white text-[10px] rounded-full w-4 h-4 inline-flex items-center justify-center ml-1 leading-none font-bold">
                          {incomingBadge > 9 ? "9+" : incomingBadge}
                        </span>
                      )}
                      {active && (
                        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-fcprimary rounded-full" />
                      )}
                      {badge && !incomingBadge && (
                        <span className="ml-0.5 bg-fcprimary text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center leading-none">
                          {badge > 99 ? "99+" : badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Right side */}
            <div className="flex items-center gap-2.5">
              {isAuthenticated ? (
                <>
                  {/* Incoming Requests */}
                  <Link
                    to="/matches/requests"
                    className="hidden sm:flex relative items-center justify-center w-9 h-9 rounded-xl text-sm font-semibold text-fcmuted2 hover:text-fcprimary hover:bg-fcsurface2 transition-all duration-200"
                    aria-label="Incoming Requests"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-6 h-6"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
                    </svg>

                    {incomingCount > 0 && (
                      <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] rounded-full w-5 h-5 flex items-center justify-center font-bold animate-bounce leading-none">
                        {incomingCount > 9 ? "9+" : incomingCount}
                      </span>
                    )}
                  </Link>

                  {/* Notification bell */}
                  <div className="hidden sm:flex items-center justify-center">
                    <NotificationBell />
                  </div>

                  {/* Avatar + name — click to go to profile */}
                  <Link to="/profile" className="hidden sm:flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${avatarColor} flex items-center justify-center text-white text-xs font-bold ring-2 ring-fcsurface shadow-sm`}>
                      {initials}
                    </div>
                    <span className="text-sm text-fctext font-medium">
                      {user?.name?.split(" ")[0]}
                    </span>
                  </Link>

                  {/* Logout */}
                  <button
                    id="navbar-logout-btn"
                    onClick={() => setShowLogoutModal(true)}
                    className="hidden sm:inline-flex items-center gap-1.5 text-sm text-fcmuted hover:text-fcdanger px-3 py-1.5 rounded-xl hover:bg-[rgba(214,87,69,0.06)] transition-all duration-200 font-medium"
                  >
                    Logout
                  </button>

                  {/* Hamburger — text label */}
                  <button
                    id="navbar-hamburger-btn"
                    className="md:hidden px-3 py-1.5 rounded-xl text-sm font-semibold text-fcmuted2 hover:text-fctext hover:bg-fcsurface2 transition-all duration-200"
                    onClick={() => setMenuOpen((o) => !o)}
                    aria-label="Toggle menu"
                  >
                    {menuOpen ? "Close" : "Menu"}
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/login" className="btn-secondary text-sm py-2 px-4">
                    Sign In
                  </Link>
                  <Link to="/register" className="btn-primary text-sm py-2 px-4">
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isAuthenticated && menuOpen && (
          <div className="md:hidden border-t border-fcborder bg-fcsurface animate-fade-in">
            <div className="px-4 py-3 space-y-1">
              {/* User info */}
              <div className="flex items-center gap-3 px-3 py-3 mb-1 border-b border-fcborder">
                <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${avatarColor} flex items-center justify-center text-white text-sm font-bold`}>
                  {initials}
                </div>
                <div>
                  <p className="text-sm font-semibold text-fctext">{user?.name}</p>
                  <p className="text-xs text-fcmuted">{user?.email}</p>
                </div>
              </div>

              {NAV_LINKS.map(({ to, label, badge, incomingBadge }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive(to)
                      ? "text-fcprimary bg-[rgba(232,113,90,0.08)] font-semibold"
                      : "text-fcmuted2 hover:text-fctext hover:bg-fcsurface2"
                  }`}
                >
                  <div className="flex items-center">
                    {label}
                    {incomingBadge && (
                      <span className="bg-red-500 text-white text-[10px] rounded-full w-4 h-4 inline-flex items-center justify-center ml-2 leading-none font-bold">
                        {incomingBadge}
                      </span>
                    )}
                  </div>
                  {badge && !incomingBadge && (
                    <span className="bg-fcprimary text-white text-[9px] font-bold rounded-full px-1.5 py-0.5 leading-none">
                      {badge}
                    </span>
                  )}
                </Link>
              ))}

              <Link
                to="/notifications"
                onClick={() => setMenuOpen(false)}
                className="flex items-center px-3 py-2.5 rounded-xl text-sm text-fcmuted2 hover:text-fctext hover:bg-fcsurface2 transition-all duration-200 font-medium"
              >
                Notifications
              </Link>

              <button
                id="navbar-mobile-logout-btn"
                onClick={() => { setMenuOpen(false); setShowLogoutModal(true); }}
                className="w-full flex items-center px-3 py-2.5 rounded-xl text-sm text-fcdanger hover:bg-[rgba(214,87,69,0.06)] transition-all duration-200 font-medium mt-1"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/20 backdrop-blur-sm animate-fade-in px-4">
          <div className="bg-fcsurface rounded-3xl p-8 w-full max-w-sm shadow-modal border border-fcborder animate-scale-in">
            <div className="text-center">
              {/* Avatar in modal */}
              <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${avatarColor} flex items-center justify-center text-white text-xl font-bold mx-auto mb-4`}>
                {initials}
              </div>
              <h3 className="text-xl font-bold text-fctext mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
                Sign out?
              </h3>
              <p className="text-sm text-fcmuted mb-7 leading-relaxed">
                You'll need to sign in again to access your matches and buddies.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 py-3 px-4 rounded-2xl text-sm font-semibold text-fctext bg-fcsurface2 hover:bg-fcsurface3 border border-fcborder transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={() => { setShowLogoutModal(false); logout(); }}
                  className="flex-1 py-3 px-4 rounded-2xl text-sm font-semibold text-white bg-fcdanger hover:bg-[#C04030] shadow-[0_2px_8px_rgba(214,87,69,0.3)] transition-all duration-200"
                >
                  Yes, sign out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
