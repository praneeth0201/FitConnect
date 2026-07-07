const LEVEL_META = {
  BEGINNER: { dot: "bg-fcsuccess shadow-[0_0_8px_rgba(16,185,129,0.5)]", label: "Beginner" },
  INTERMEDIATE: { dot: "bg-fcwarning shadow-[0_0_8px_rgba(245,158,11,0.5)]", label: "Intermediate" },
  ADVANCED: { dot: "bg-fcdanger shadow-[0_0_8px_rgba(239,68,68,0.5)]", label: "Advanced" },
};

const LevelBadge = ({ level }) => {
  const meta = LEVEL_META[level] || {
    dot: "bg-white/20",
    label: level?.replace(/_/g, " ") || "Unknown",
  };

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-fcmuted2">
      <span className={`w-2 h-2 rounded-full ${meta.dot} flex-shrink-0`} />
      {meta.label}
    </span>
  );
};

export default LevelBadge;
