const GOAL_META = {
  WEIGHT_LOSS: {
    label: "Weight Loss",
    styles: "bg-[rgba(214,87,69,0.08)] text-fcdanger border-[rgba(214,87,69,0.15)]",
  },
  MUSCLE_GAIN: {
    label: "Muscle Gain",
    styles: "bg-[rgba(232,113,90,0.08)] text-fcprimary border-[rgba(232,113,90,0.15)]",
  },
  ENDURANCE: {
    label: "Endurance",
    styles: "bg-[rgba(76,175,132,0.08)] text-fcsuccess border-[rgba(76,175,132,0.15)]",
  },
  FLEXIBILITY: {
    label: "Flexibility",
    styles: "bg-[rgba(107,144,128,0.08)] text-fcaccent border-[rgba(107,144,128,0.15)]",
  },
  GENERAL_FITNESS: {
    label: "General Fitness",
    styles: "bg-[rgba(212,146,74,0.08)] text-[rgb(180,120,50)] border-[rgba(212,146,74,0.15)]",
  },
};

const GoalBadge = ({ goal }) => {
  const meta = GOAL_META[goal] || {
    label: goal?.replace(/_/g, " ") || "Unknown",
    styles: "bg-fcsurface2 text-fcmuted2 border-fcborder",
  };

  return (
    <span
      className={`inline-flex items-center rounded-lg px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase border ${meta.styles}`}
    >
      {meta.label}
    </span>
  );
};

export default GoalBadge;
