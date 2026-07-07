import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import Layout from "../components/layout/Layout";
import * as profileApi from "../api/profileApi";

// ── Helpers ───────────────────────────────────────────────────────────────────
const AVATAR_GRADIENTS = [
  ["#E8715A", "#D4924A"],
  ["#6B9080", "#4CAF84"],
  ["#7B68EE", "#6A5ACD"],
  ["#E07A5F", "#E8715A"],
  ["#4CAF84", "#3CB371"],
];

const nameToGradient = (name = "") => {
  const hash = [...name].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const [a, b] = AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
  return `linear-gradient(135deg, ${a}, ${b})`;
};

const getInitials = (name = "") => {
  const words = name.trim().split(/\s+/);
  if (words.length > 1) return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase() || "?";
};

const PREFERRED_TIME_MAP = {
  MORNING:   { label: "Morning",   range: "5 AM – 12 PM",   icon: "🌅" },
  AFTERNOON: { label: "Afternoon", range: "12 PM – 5 PM",   icon: "☀️" },
  EVENING:   { label: "Evening",   range: "5 PM – 9 PM",    icon: "🌆" },
  NIGHT:     { label: "Night",     range: "9 PM – 12 AM",   icon: "🌙" },
};

const GOAL_CONFIG = {
  MUSCLE_GAIN: { label: "Muscle gain", color: "#E8715A", bg: "rgba(232,113,90,0.1)", icon: "⚡" },
  WEIGHT_LOSS: { label: "Weight loss", color: "#D4924A", bg: "rgba(212,146,74,0.1)", icon: "🔥" },
  ENDURANCE:   { label: "Endurance",   color: "#6B9080", bg: "rgba(107,144,128,0.1)", icon: "🏃" },
  FLEXIBILITY: { label: "Flexibility", color: "#7B68EE", bg: "rgba(123,104,238,0.1)", icon: "🧘" },
  GENERAL:     { label: "General",     color: "#4CAF84", bg: "rgba(76,175,132,0.1)",  icon: "💪" },
};

const LEVEL_CONFIG = {
  BEGINNER:     { label: "Beginner",     color: "#4CAF84", bg: "rgba(76,175,132,0.1)" },
  INTERMEDIATE: { label: "Intermediate", color: "#6B9080", bg: "rgba(107,144,128,0.1)" },
  ADVANCED:     { label: "Advanced",     color: "#E8715A", bg: "rgba(232,113,90,0.1)" },
};

const ALL_DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const DAY_SHORT = { MON: "Mon", TUE: "Tue", WED: "Wed", THU: "Thu", FRI: "Fri", SAT: "Sat", SUN: "Sun" };

// ── Skeleton ─────────────────────────────────────────────────────────────────
const Skeleton = ({ className = "" }) => (
  <div className={`animate-pulse bg-gray-100 rounded-xl ${className}`} />
);

// ── Section wrapper with staggered animation ──────────────────────────────────
const Section = ({ children, delay = 0, className = "" }) => (
  <div
    className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-6 ${className}`}
    style={{
      animation: `profileSectionIn 0.45s ease both`,
      animationDelay: `${delay}ms`,
    }}
  >
    {children}
  </div>
);

const SectionLabel = ({ children }) => (
  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-gray-400 mb-3">{children}</p>
);

// ── Main Page ─────────────────────────────────────────────────────────────────
const ProfilePage = () => {
  const { userId } = useParams();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setIsLoading(true);
    const fetchProfile = userId ? profileApi.getProfileByUserId(userId) : profileApi.getMyProfile();
    
    fetchProfile
      .then((res) => setProfile(res.data))
      .catch(() => setError("Failed to load profile. Please try again."))
      .finally(() => setIsLoading(false));
  }, [userId]);

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto py-8 px-4 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-start gap-5">
              <Skeleton className="w-20 h-20 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-3 pt-1">
                <Skeleton className="h-6 w-44" />
                <Skeleton className="h-4 w-60" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-3">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-8 w-48" />
            </div>
          ))}
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto py-16 px-4 text-center">
          <div className="text-5xl mb-4">😕</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Something went wrong</h2>
          <p className="text-gray-500 text-sm mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </Layout>
    );
  }

  const {
    userName = "",
    userAvatarUrl,
    city,
    age,
    gender,
    bio,
    fitnessGoal,
    fitnessLevel,
    workoutTypes = [],
    workoutDays = [],
    preferredTime,
  } = profile || {};

  const initials = getInitials(userName);
  const gradient = nameToGradient(userName);
  const goalCfg = GOAL_CONFIG[fitnessGoal] || null;
  const levelCfg = LEVEL_CONFIG[fitnessLevel] || null;
  const timeCfg = PREFERRED_TIME_MAP[preferredTime] || null;

  const metaParts = [
    city,
    age ? `${age}` : null,
    gender ? (gender.charAt(0) + gender.slice(1).toLowerCase()) : null,
  ].filter(Boolean);

  return (
    <Layout>
      {/* Inject keyframes dynamically */}
      <style>{`
        @keyframes profileSectionIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes avatarPop {
          from { opacity: 0; transform: scale(0.85); }
          to   { opacity: 1; transform: scale(1); }
        }
        @keyframes dotPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50%       { transform: scale(1.4); opacity: 0.7; }
        }
      `}</style>

      <div className="max-w-2xl mx-auto py-8 px-4 space-y-4">

        {/* ── Hero card ─────────────────────────────────────────────────── */}
        <Section delay={0} className="relative overflow-hidden">
          {/* Decorative blob */}
          <div
            className="absolute -top-10 -right-10 w-48 h-48 rounded-full pointer-events-none"
            style={{ background: "radial-gradient(circle, rgba(232,113,90,0.08) 0%, transparent 70%)" }}
          />

          <div className="flex items-start gap-5 relative z-10">
            {/* Avatar */}
            <div className="relative flex-shrink-0" style={{ animation: "avatarPop 0.5s ease both" }}>
              {userAvatarUrl ? (
                <img
                  src={userAvatarUrl}
                  alt={userName}
                  className="w-20 h-20 rounded-full object-cover ring-4 ring-white shadow-md"
                />
              ) : (
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-black ring-4 ring-white shadow-md"
                  style={{ background: gradient }}
                >
                  {initials}
                </div>
              )}
              {/* Online dot */}
              <span
                className="absolute bottom-0.5 right-0.5 w-4 h-4 bg-green-500 rounded-full border-2 border-white"
                style={{ animation: "dotPulse 2s ease-in-out infinite" }}
              />
            </div>

            {/* Name + meta */}
            <div className="flex-1 min-w-0 pt-0.5">
              <h1 className="text-2xl font-black text-gray-900 leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
                {userName || "Your Profile"}
              </h1>
              {metaParts.length > 0 && (
                <p className="text-sm text-gray-500 mt-1 flex items-center gap-1.5 flex-wrap">
                  <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                  </svg>
                  {metaParts.join("  ·  ")}
                </p>
              )}
            </div>

            {/* Edit button */}
            {!userId && (
              <Link
                to="/setup"
                className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:border-gray-300 hover:bg-gray-50 transition-all duration-200"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
                </svg>
                Edit
              </Link>
            )}
          </div>

          {/* Bio */}
          {bio && (
            <p className="mt-5 pt-5 border-t border-gray-100 text-sm text-gray-600 leading-relaxed">
              {bio}
            </p>
          )}
          {!bio && (
            <p className="mt-5 pt-5 border-t border-gray-100 text-sm text-gray-400 italic">
              {userId ? "No bio provided" : (
                <>No bio yet — <Link to="/setup" className="text-indigo-500 hover:underline">add one</Link></>
              )}
            </p>
          )}
        </Section>

        {/* ── Fitness Goal & Level ─────────────────────────────────────── */}
        {(goalCfg || levelCfg) && (
          <Section delay={80}>
            <SectionLabel>Fitness Goal &amp; Level</SectionLabel>
            <div className="flex flex-wrap gap-2">
              {goalCfg && (
                <span
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold"
                  style={{ color: goalCfg.color, background: goalCfg.bg }}
                >
                  {goalCfg.icon} {goalCfg.label}
                </span>
              )}
              {levelCfg && (
                <span
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold"
                  style={{ color: levelCfg.color, background: levelCfg.bg }}
                >
                  🌿 {levelCfg.label}
                </span>
              )}
            </div>
          </Section>
        )}

        {/* ── Workout Types ────────────────────────────────────────────── */}
        {workoutTypes.length > 0 && (
          <Section delay={160}>
            <SectionLabel>Workout Types</SectionLabel>
            <div className="flex flex-wrap gap-2">
              {workoutTypes.map((type) => (
                <span
                  key={type}
                  className="px-4 py-1.5 rounded-full text-sm font-medium text-gray-700 border border-gray-200 bg-gray-50 hover:border-gray-300 transition-colors"
                >
                  {type.replace(/_/g, " ")}
                </span>
              ))}
            </div>
          </Section>
        )}

        {/* ── Active Days ──────────────────────────────────────────────── */}
        {workoutDays.length > 0 && (
          <Section delay={240}>
            <SectionLabel>Active Days</SectionLabel>
            <div className="flex flex-wrap gap-2.5">
              {ALL_DAYS.map((day) => {
                const active = workoutDays.map((d) => d.toUpperCase()).includes(day);
                return (
                  <div
                    key={day}
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-200 ${
                      active
                        ? "text-[#E8715A] border-2 border-[#E8715A] bg-[rgba(232,113,90,0.06)] shadow-sm"
                        : "text-gray-400 border border-gray-200 bg-white"
                    }`}
                  >
                    {DAY_SHORT[day]}
                  </div>
                );
              })}
            </div>
          </Section>
        )}

        {/* ── Preferred Time ───────────────────────────────────────────── */}
        {timeCfg && (
          <Section delay={320}>
            <SectionLabel>Preferred Time</SectionLabel>
            <div className="flex items-center gap-3">
              <span className="text-2xl">{timeCfg.icon}</span>
              <div>
                <span className="text-base font-semibold text-gray-900">{timeCfg.label}</span>
                <span className="ml-2 text-sm text-gray-500">{timeCfg.range}</span>
              </div>
            </div>
          </Section>
        )}

        {/* Empty state — profile incomplete */}
        {!userId && !goalCfg && !levelCfg && workoutTypes.length === 0 && workoutDays.length === 0 && !timeCfg && (
          <Section delay={80} className="text-center py-8">
            <div className="text-4xl mb-3">🏋️</div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">Complete your profile</h3>
            <p className="text-sm text-gray-500 mb-5">Add your fitness goals and workout preferences to get better matches.</p>
            <Link
              to="/setup"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
            >
              Set Up Profile
            </Link>
          </Section>
        )}

      </div>
    </Layout>
  );
};

export default ProfilePage;
