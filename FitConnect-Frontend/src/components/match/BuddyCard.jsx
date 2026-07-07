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

const nameToGradient = (name = "") => {
  const colorIndex = name.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[colorIndex];
};

const getInitials = (name = "") =>
  name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "?";

// ── Connect button variants ──────────────────────────────────────────────────
const ConnectButton = ({ userId, connectingIds, connectedIds, onConnect }) => {
  const isConnecting = connectingIds.has(userId);
  const isSent = connectedIds.has(userId);

  if (isSent) {
    return (
      <button
        disabled
        className="w-full py-2.5 px-3 rounded-2xl text-[11px] font-bold uppercase tracking-wider bg-fcsurface2 border border-fcborder text-fcmuted cursor-not-allowed text-center"
      >
        Request Sent
      </button>
    );
  }

  if (isConnecting) {
    return (
      <button
        disabled
        className="w-full py-2.5 px-3 rounded-2xl text-[11px] font-bold uppercase tracking-wider bg-[rgba(232,113,90,0.5)] text-white cursor-not-allowed text-center"
      >
        Sending...
      </button>
    );
  }

  return (
    <button
      onClick={() => onConnect(userId)}
      className="btn-primary w-full py-2.5 px-3 rounded-2xl text-[11px] font-bold uppercase tracking-wider text-center"
    >
      Connect
    </button>
  );
};

// ── BuddyCard ────────────────────────────────────────────────────────────────
const BuddyCard = ({ match, onConnect, connectingIds, connectedIds, isOnline, index = 0 }) => {
  const {
    userId,
    userName,
    name,
    userAvatarUrl,
    avatarUrl,
    city,
    fitnessGoal,
    fitnessLevel,
    workoutDays = [],
    workoutTypes = [],
    compatibilityPercent = 0,
  } = match;

  // Backend MatchResponse uses userName/userAvatarUrl; fall back to name/avatarUrl for safety
  const displayName = userName || name || "Unknown User";
  const displayAvatar = userAvatarUrl || avatarUrl;

  const initials = getInitials(displayName);
  const gradient = nameToGradient(displayName);
  const online = isOnline(userId);

  // Show max 4 workout type chips; overflow as "+N more"
  const visibleTypes = workoutTypes.slice(0, 4);
  const extraCount = workoutTypes.length - visibleTypes.length;

  return (
    <div
      className="card p-5 hover:border-[rgba(232,113,90,0.3)] hover:-translate-y-0.5 transition-all duration-300 flex items-start gap-6 animate-card-enter"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      {/* LEFT — Avatar */}
      <div className="relative flex-shrink-0">
        {displayAvatar ? (
          <img
            src={displayAvatar}
            alt={displayName}
            className="w-16 h-16 rounded-full object-cover ring-4 ring-fcsurface shadow-sm"
          />
        ) : (
          <div
            className={`w-16 h-16 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-xl font-black ring-4 ring-fcsurface shadow-sm`}
          >
            {initials}
          </div>
        )}

        {/* Online indicator */}
        <span
          className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-fcsurface ${
            online ? "bg-fcsuccess animate-online-pulse" : "bg-fcmuted"
          }`}
          title={online ? "Online" : "Offline"}
        />
      </div>

      {/* MIDDLE — Details */}
      <div className="flex-1 min-w-0 space-y-3">
        {/* Row 1: Name + badges */}
        <div className="flex items-center flex-wrap gap-3">
          <h3
            className="font-black text-fctext text-xl leading-none"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {displayName}
          </h3>
          {fitnessGoal && <GoalBadge goal={fitnessGoal} />}
          {fitnessLevel && <LevelBadge level={fitnessLevel} />}
        </div>

        {/* Row 2: Location */}
        {city && (
          <p className="text-xs text-fcmuted font-bold uppercase tracking-wide">
            Location: <span className="text-fctext">{city}</span>
          </p>
        )}

        {/* Row 3: Workout days */}
        <WorkoutDayChips days={workoutDays} />

        {/* Row 4: Workout type chips */}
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

      {/* RIGHT — Score ring + button */}
      <div className="flex-shrink-0 flex flex-col items-center justify-between gap-4 w-28">
        <ScoreRing score={compatibilityPercent} size="md" />
        <ConnectButton
          userId={userId}
          connectingIds={connectingIds}
          connectedIds={connectedIds}
          onConnect={onConnect}
        />
      </div>
    </div>
  );
};

export default BuddyCard;
