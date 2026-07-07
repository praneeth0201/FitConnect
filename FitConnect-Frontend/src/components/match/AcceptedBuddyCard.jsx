import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ScoreRing from "./ScoreRing";
import GoalBadge from "./GoalBadge";
import LevelBadge from "./LevelBadge";
import WorkoutDayChips from "./WorkoutDayChips";
import { chatApi } from "../../api/chatApi";

const AVATAR_COLORS = [
  'from-pink-400 to-rose-400',
  'from-violet-400 to-purple-400',
  'from-blue-400 to-indigo-400',
  'from-emerald-400 to-teal-400',
  'from-amber-400 to-orange-400',
  'from-cyan-400 to-sky-400',
];

const nameToGradient = (name = "") => {
  const colorIndex = name.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[colorIndex];
};

const getInitials = (name = "") => {
  const words = name.trim().split(/\s+/);
  if (words.length > 1) {
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "?";
};

const timeAgo = (dateString) => {
  if (!dateString) return '';
  const seconds = Math.floor((new Date() - new Date(dateString)) / 1000);
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  return new Date(dateString).toLocaleDateString();
};

const AcceptedBuddyCard = ({ match, isOnline, index = 0 }) => {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  
  const {
    id,
    matchId: directMatchId,
    // Backend MatchResponse DTO has flat root-level fields
    userName,
    userAvatarUrl,
    compatibilityPercent = 0,
    matchedAt,
    createdAt,
    // Fitness profile fields from MatchResponse
    city,
    fitnessGoal,
    fitnessLevel,
    workoutDays = [],
    workoutTypes = [],
    // Legacy sub-object fallbacks (in case structure ever changes)
    user,
    toUser,
    fromUser,
  } = match;
  
  const matchId = directMatchId || id;

  useEffect(() => {
    if (matchId) {
      chatApi.getUnreadCount(matchId)
        .then(count => setUnreadCount(count))
        .catch(err => console.error("Failed to fetch unread count", err));
    }
  }, [matchId]);

  // Prefer flat fields from MatchResponse DTO; fall back to sub-object if present
  const profile = user || toUser || fromUser || match;
  const name = userName || profile?.name || "Unknown User";
  const avatarUrl = userAvatarUrl || profile?.avatarUrl;

  const initials = getInitials(name);
  const gradient = nameToGradient(name);

  const visibleTypes = workoutTypes.slice(0, 4);
  const extraCount = workoutTypes.length - visibleTypes.length;

  const matchDateString = matchedAt || createdAt || new Date().toISOString();
  
  return (
    <div
      className="card p-5 hover:border-[rgba(232,113,90,0.3)] hover:-translate-y-0.5 transition-all duration-300 flex items-start gap-6 animate-card-enter bg-white rounded-2xl shadow-sm border border-gray-100"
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
          <h3
            className="font-black text-fctext text-xl leading-none"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {name}
          </h3>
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
      <div className="flex-shrink-0 flex flex-col items-center justify-center gap-3 w-32">
        <ScoreRing score={compatibilityPercent} size="sm" />
        
        <p className="text-xs text-gray-400 -mt-1 text-center whitespace-nowrap">
          Matched {timeAgo(matchDateString)}
        </p>

        <div className="relative w-full mt-1">
          <button
            onClick={() => navigate(`/chat/${matchId}`)}
            className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-semibold text-sm py-2 w-full hover:shadow-lg hover:shadow-indigo-200 transition-all"
          >
            💬 Chat
          </button>
          {unreadCount > 0 && (
            <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold shadow-sm">
              {unreadCount > 99 ? '99+' : unreadCount}
            </div>
          )}
        </div>

        <div className="mt-1">
          {isOnline ? (
            <span className="text-xs text-emerald-600 font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              🟢 Online now
            </span>
          ) : (
            <span className="text-xs text-gray-400">
              ⚫ Offline
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default AcceptedBuddyCard;
