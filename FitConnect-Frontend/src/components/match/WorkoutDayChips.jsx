const ALL_DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

const WorkoutDayChips = ({ days = [] }) => {
  const activeDays = new Set(days.map((d) => d.toUpperCase()));

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {ALL_DAYS.map((day) => {
        const active = activeDays.has(day);
        return (
          <span
            key={day}
            className={`w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-bold select-none border transition-all duration-300 ${
              active
                ? "bg-[rgba(232,113,90,0.08)] text-fcprimary border-[rgba(232,113,90,0.2)]"
                : "bg-fcsurface text-fcmuted border-fcborder"
            }`}
            title={active ? `${day} — workout day` : day}
          >
            {day.slice(0, 1)}
          </span>
        );
      })}
    </div>
  );
};

export default WorkoutDayChips;
