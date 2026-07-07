import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "../components/layout/Layout";
import useAuth from "../hooks/useAuth";
import useMatchStore from "../store/matchStore";

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { matches, fetchMatches, isLoading } = useMatchStore();

  useEffect(() => {
    // Just fetch quickly on mount to get recent matches count if needed
    fetchMatches();
  }, [fetchMatches]);

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  // Deterministic avatar color
  const AVATAR_COLORS = [
    "bg-[#E8715A]", "bg-[#6B9080]", "bg-[#D4924A]",
    "bg-[#7B68EE]", "bg-[#4CAF84]", "bg-[#E07A5F]",
  ];
  const avatarColor = user?.name
    ? AVATAR_COLORS[[...user.name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length]
    : "bg-fcprimary";

  // Quick Action cards — text only, staggered animation
  const actions = [
    {
      title: "Find Buddies",
      desc: "Browse AI-matched workout partners.",
      to: "/matches",
      accent: "border-l-4 border-l-fcprimary",
    },
    {
      title: "My Schedule",
      desc: "Manage your availability.",
      to: "/schedule",
      accent: "border-l-4 border-l-fcaccent",
    },
    {
      title: "Active Connections",
      desc: "View sent and received requests.",
      to: "/connections",
      accent: "border-l-4 border-l-fcenergy",
    },
    {
      title: "Profile Details",
      desc: "Update your goals and stats.",
      to: "/profile",
      accent: "border-l-4 border-l-fcmuted",
    },
  ];

  return (
    <Layout>
      <div className="space-y-8 page-enter relative z-10">
        
        {/* Hero Section */}
        <div className="relative overflow-hidden bg-gradient-hero rounded-3xl p-8 sm:p-10 border border-fcborder shadow-card">
          <div className="absolute right-0 bottom-0 w-64 h-64 blob blob-coral transform translate-x-10 translate-y-10" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className={`w-20 h-20 rounded-full ${avatarColor} flex items-center justify-center text-white text-2xl font-black shadow-button`}>
                {initials}
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl font-black text-fctext mb-1 tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
                  Welcome back, {user?.name?.split(" ")[0] || "User"}
                </h1>
                <p className="text-fcmuted font-medium">
                  {matches.length > 0
                    ? `You have ${matches.length} potential matches waiting.`
                    : "Ready to crush your next workout?"}
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate("/matches")}
              className="btn-primary flex-shrink-0"
            >
              Start Matching
            </button>
          </div>
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main content (Left 2/3) */}
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h2 className="text-2xl font-black text-fctext mb-5" style={{ fontFamily: "'Playfair Display', serif" }}>
                Quick Actions
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {actions.map((act, i) => (
                  <Link
                    key={act.to}
                    to={act.to}
                    className={`card p-5 group flex flex-col justify-center animate-card-enter ${act.accent}`}
                    style={{ animationDelay: `${0.1 * i}s` }}
                  >
                    <h3 className="font-bold text-lg text-fctext group-hover:text-fcprimary transition-colors">
                      {act.title}
                    </h3>
                    <p className="text-sm text-fcmuted mt-1 font-medium">{act.desc}</p>
                  </Link>
                ))}
              </div>
            </section>

            <section>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-2xl font-black text-fctext" style={{ fontFamily: "'Playfair Display', serif" }}>
                  Recent Matches
                </h2>
                <Link to="/matches" className="text-sm font-semibold text-fcprimary hover:underline">
                  View all
                </Link>
              </div>
              
              <div className="card border border-fcborder overflow-hidden">
                {isLoading ? (
                  <div className="p-6 text-center text-fcmuted font-medium">Loading matches...</div>
                ) : matches.length === 0 ? (
                  <div className="p-8 text-center text-fcmuted font-medium">
                    No matches found yet.
                  </div>
                ) : (
                  <div className="divide-y divide-fcborder">
                    {matches.slice(0, 3).map((match, i) => {
                      const name = match.name || "Unknown User";
                      const matchInitials = name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
                      const mColor = AVATAR_COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length];
                      
                      return (
                        <div key={match.userId} className="flex items-center justify-between p-5 hover:bg-fcsurface2 transition-colors">
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-full ${mColor} flex items-center justify-center text-white text-sm font-bold shadow-sm`}>
                              {matchInitials}
                            </div>
                            <div>
                              <p className="font-bold text-fctext">{name}</p>
                              <p className="text-xs text-fcmuted font-semibold mt-0.5">
                                {match.fitnessGoal?.replace(/_/g, " ")} • {match.city}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-black text-fcprimary tracking-tighter" style={{ fontFamily: "'Playfair Display', serif" }}>
                              {match.compatibilityPercent}%
                            </p>
                            <p className="text-[10px] uppercase font-bold text-fcmuted tracking-wider">Match</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Sidebar (Right 1/3) */}
          <div className="space-y-8">
            <section>
              <h2 className="text-2xl font-black text-fctext mb-5" style={{ fontFamily: "'Playfair Display', serif" }}>
                Activity
              </h2>
              <div className="card p-6 border border-fcborder">
                <div className="space-y-6">
                  {/* Fake Activity items */}
                  <div className="relative pl-6 before:content-[''] before:absolute before:left-1 before:top-2 before:bottom-[-24px] before:w-0.5 before:bg-fcborder">
                    <div className="absolute left-0 top-2 w-2.5 h-2.5 rounded-full bg-fcprimary ring-4 ring-fcsurface" />
                    <p className="text-sm font-semibold text-fctext">Profile Updated</p>
                    <p className="text-xs text-fcmuted font-medium mt-0.5">2 days ago</p>
                  </div>
                  
                  <div className="relative pl-6 before:content-[''] before:absolute before:left-1 before:top-2 before:bottom-[-24px] before:w-0.5 before:bg-fcborder">
                    <div className="absolute left-0 top-2 w-2.5 h-2.5 rounded-full bg-fcaccent ring-4 ring-fcsurface" />
                    <p className="text-sm font-semibold text-fctext">Matched with Sarah</p>
                    <p className="text-xs text-fcmuted font-medium mt-0.5">5 days ago</p>
                  </div>

                  <div className="relative pl-6">
                    <div className="absolute left-0 top-2 w-2.5 h-2.5 rounded-full bg-fcsurface3 ring-4 ring-fcsurface" />
                    <p className="text-sm font-semibold text-fctext">Account Created</p>
                    <p className="text-xs text-fcmuted font-medium mt-0.5">1 week ago</p>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <div className="bg-gradient-warm rounded-3xl p-6 border border-[rgba(214,87,69,0.1)] shadow-card flex flex-col items-start gap-4">
                <h3 className="text-xl font-black text-fctext" style={{ fontFamily: "'Playfair Display', serif" }}>
                  Need help?
                </h3>
                <p className="text-sm font-medium text-fcmuted leading-relaxed">
                  Our AI is constantly learning to find you better matches. Fill out your bio completely for a 3x boost in matching accuracy.
                </p>
                <Link to="/profile" className="text-sm font-bold text-fcdanger hover:underline mt-2">
                  Edit Profile →
                </Link>
              </div>
            </section>
          </div>

        </div>
      </div>
    </Layout>
  );
};

export default DashboardPage;
