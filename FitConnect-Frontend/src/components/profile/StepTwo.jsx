import { WORKOUT_DAYS, PREFERRED_TIMES, WORKOUT_TYPES } from "../../utils/constants";

const StepTwo = ({ formData, onChange }) => {
  const toggleDay = (day) => {
    const current = formData.workoutDays || [];
    const updated = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day];
    onChange("workoutDays", updated);
  };

  const toggleType = (type) => {
    const current = formData.workoutTypes || [];
    const updated = current.includes(type)
      ? current.filter((t) => t !== type)
      : [...current, type];
    onChange("workoutTypes", updated);
  };

  const handleTime = (val) => onChange("preferredTime", val);

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Workout Days */}
      <div>
        <h3 className="text-lg font-bold text-fctext mb-1.5" style={{ fontFamily: "'Playfair Display', serif" }}>
          Which days do you work out?
        </h3>
        <p className="text-sm text-fcmuted mb-5 font-medium">
          Select all days that apply — match with people on your schedule.
        </p>
        <div className="flex flex-wrap gap-3">
          {WORKOUT_DAYS.map(({ value, label }) => {
            const selected = (formData.workoutDays || []).includes(value);
            return (
              <button
                key={value}
                type="button"
                id={`day-${value}`}
                onClick={() => toggleDay(value)}
                className={`w-14 h-14 rounded-full border font-bold text-sm transition-all duration-300 flex items-center justify-center ${
                  selected
                    ? "border-fcprimary bg-[rgba(232,113,90,0.08)] text-fcprimary shadow-button"
                    : "border-fcborder bg-fcsurface text-fcmuted hover:border-[rgba(232,113,90,0.4)] hover:text-fctext hover:shadow-sm"
                }`}
              >
                {label.slice(0, 3)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Preferred Time */}
      <div>
        <h3 className="text-lg font-bold text-fctext mb-1.5" style={{ fontFamily: "'Playfair Display', serif" }}>
          When do you prefer to work out?
        </h3>
        <p className="text-sm text-fcmuted mb-5 font-medium">
          Pick your favourite time window.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {PREFERRED_TIMES.map(({ value, label, range }) => {
            const selected = formData.preferredTime === value;
            return (
              <button
                key={value}
                type="button"
                id={`time-${value}`}
                onClick={() => handleTime(value)}
                className={`relative flex flex-col items-start p-5 rounded-2xl border text-left transition-all duration-300 overflow-hidden ${
                  selected
                    ? "border-fcprimary bg-[rgba(232,113,90,0.04)] shadow-button"
                    : "border-fcborder bg-fcsurface hover:border-[rgba(232,113,90,0.4)] hover:shadow-card"
                }`}
              >
                {selected && (
                  <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-fcprimary" />
                )}
                <span className={`font-bold mb-1 ${selected ? "text-fcprimary pl-2" : "text-fctext"}`}>
                  {label}
                </span>
                <span className={`text-xs font-medium ${selected ? "text-fctext pl-2" : "text-fcmuted"}`}>
                  {range}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Workout Types */}
      <div>
        <h3 className="text-lg font-bold text-fctext mb-1.5" style={{ fontFamily: "'Playfair Display', serif" }}>
          What types of workouts do you enjoy?
        </h3>
        <p className="text-sm text-fcmuted mb-5 font-medium">
          Select all that you're into — mix and match!
        </p>
        <div className="flex flex-wrap gap-2.5">
          {WORKOUT_TYPES.map(({ value, label }) => {
            const selected = (formData.workoutTypes || []).includes(value);
            return (
              <button
                key={value}
                type="button"
                id={`type-${value}`}
                onClick={() => toggleType(value)}
                className={`px-4 py-2 rounded-full border font-semibold text-sm transition-all duration-300 ${
                  selected
                    ? "border-fcprimary bg-[rgba(232,113,90,0.08)] text-fcprimary shadow-button"
                    : "border-fcborder bg-fcsurface text-fcmuted hover:border-[rgba(232,113,90,0.4)] hover:text-fctext hover:shadow-sm"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StepTwo;
