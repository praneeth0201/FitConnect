import { useState } from "react";
import { Link } from "react-router-dom";
import ScoreRing from "./ScoreRing";
import GoalBadge from "./GoalBadge";
import LevelBadge from "./LevelBadge";
import WorkoutDayChips from "./WorkoutDayChips";

const AVATAR_COLORS = [
  'from-pink-400 to-rose-400',
  'from-violet-400 to-purple-400',
  'from-blue-400 to-indigo-400',
  'from-emerald-400 to-teal-400',
  'from-amber-400 to-orange-400',
  'from-cyan-400 to-sky-400',
];

const getInitials = (name = "") => {
  const words = name.trim().split(/\s+/);
  if (words.length > 1) {
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "?";
};

const IncomingRequestCard = ({ match, onAccept, onDecline, index = 0 }) => {
  const [accepting, setAccepting] = useState(false);
  const [declining, setDeclining] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [removed, setRemoved] = useState(false);

  const {
    id,
    matchId: directMatchId,
    userName,
    userAvatarUrl,
    city,
    fitnessGoal,
    fitnessLevel,
    workoutDays = [],
    workoutTypes = [],
    compatibilityPercent = 0,
    user,
    toUser,
    fromUser
  } = match;

  const matchId = directMatchId || id;

  const profile = user || toUser || fromUser || match;
  const name = userName || profile?.name || "Unknown User";
  const avatarUrl = userAvatarUrl || profile?.avatarUrl;

  const initials = getInitials(name);
  const colorIndex = name.charCodeAt(0) % AVATAR_COLORS.length;
  const gradient = AVATAR_COLORS[colorIndex];

  const visibleTypes = workoutTypes.slice(0, 4);
  const extraCount = workoutTypes.length - visibleTypes.length;

  const handleAccept = async () => {
    setAccepting(true);
    await onAccept(matchId, name);
    setAccepting(false);
    setAccepted(true);
    setTimeout(() => {
      setRemoved(true);
    }, 1000);
  };

  const handleDecline = async () => {
    setDeclining(true);
    await onDecline(matchId);
    setDeclining(false);
    setRemoved(true);
  };

  if (removed) {
    return null;
  }

  const isTransitioning = declining || accepted;

  return (
    <div
      className={`card p-5 hover:border-[rgba(232,113,90,0.3)] hover:-translate-y-0.5 transition-all duration-300 flex items-start gap-6 animate-card-enter bg-white rounded-2xl shadow-sm border border-gray-100 ${
        isTransitioning ? "opacity-0 scale-95 transition-all duration-300 pointer-events-none" : ""
      }`}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      {/* LEFT — Avatar */}
      <div className="relative flex-shrink-0">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={name}
            className="w-16 h-16 rounded-full object-cover ring-4 ring-fcsurface shadow-sm"
          />
        ) : (
          <div
            className={`w-16 h-16 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-xl font-black ring-4 ring-fcsurface shadow-sm`}
          >
            {initials}
          </div>
        )}
      </div>

      {/* MIDDLE — Details */}
      <div className="flex-1 min-w-0 space-y-3">
        <div className="flex items-center flex-wrap gap-3">
          <Link to={`/profile/${profile.userId || profile.id}`}>
            <h3
              className="font-black text-fctext text-xl leading-none hover:text-fcprimary transition-colors cursor-pointer"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {name}
            </h3>
          </Link>
          {fitnessGoal && <GoalBadge goal={fitnessGoal} />}
          {fitnessLevel && <LevelBadge level={fitnessLevel} />}
        </div>

        {city && (
          <p className="text-xs text-fcmuted font-bold uppercase tracking-wide">
            Location: <span className="text-fctext">{city}</span>
          </p>
        )}

        <WorkoutDayChips days={workoutDays} />

        {workoutTypes.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {visibleTypes.map((type) => (
              <span
                key={type}
                className="bg-fcsurface2 text-fctext text-[11px] font-bold uppercase tracking-wider rounded-lg px-2.5 py-1"
              >
                {type.replace(/_/g, " ")}
              </span>
            ))}
            {extraCount > 0 && (
              <span className="bg-[rgba(232,113,90,0.1)] text-fcprimary text-[11px] font-bold uppercase tracking-wider rounded-lg px-2.5 py-1">
                +{extraCount} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* RIGHT — Actions */}
      <div className="flex-shrink-0 flex flex-col items-center justify-between gap-3 w-32">
        <ScoreRing score={compatibilityPercent} size="md" />
        
        <div className="w-full space-y-2 mt-2">
          {accepted ? (
            <button
              disabled
              className="bg-emerald-100 text-emerald-700 rounded-xl font-semibold text-sm py-2 w-full flex items-center justify-center gap-2"
            >
              ✓ Accepted
            </button>
          ) : (
            <button
              onClick={handleAccept}
              disabled={accepting || declining}
              className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold text-sm py-2 w-full hover:shadow-lg hover:shadow-emerald-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {accepting ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Accepting...
                </>
              ) : (
                "Accept"
              )}
            </button>
          )}

          {!accepted && (
            <button
              onClick={handleDecline}
              disabled={accepting || declining}
              className="bg-white border border-red-200 text-red-400 rounded-xl font-semibold text-sm py-2 w-full hover:bg-red-50 hover:text-red-500 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {declining ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-red-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Declining...
                </>
              ) : (
                "Decline"
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default IncomingRequestCard;
