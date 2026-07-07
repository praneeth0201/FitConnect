import { FITNESS_GOALS, FITNESS_LEVELS } from "../../utils/constants";

const StepOne = ({ formData, onChange }) => {
  const handleGoal  = (val) => onChange("fitnessGoal", val);
  const handleLevel = (val) => onChange("fitnessLevel", val);

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Fitness Goal */}
      <div>
        <h3 className="text-lg font-bold text-fctext mb-1.5" style={{ fontFamily: "'Playfair Display', serif" }}>
          What's your primary fitness goal?
        </h3>
        <p className="text-sm text-fcmuted mb-5 font-medium">
          Choose one goal to find buddies who share your vision.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {FITNESS_GOALS.map(({ value, label }) => {
            const selected = formData.fitnessGoal === value;
            return (
              <button
                key={value}
                type="button"
                id={`goal-${value}`}
                onClick={() => handleGoal(value)}
                className={`relative flex items-center p-4 rounded-2xl border text-left transition-all duration-300 overflow-hidden ${
                  selected
                    ? "border-fcprimary bg-[rgba(232,113,90,0.04)] shadow-button"
                    : "border-fcborder bg-fcsurface hover:border-[rgba(232,113,90,0.4)] hover:shadow-card"
                }`}
              >
                {selected && (
                  <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-fcprimary" />
                )}
                <span className={`font-semibold text-sm ${selected ? "text-fcprimary pl-2" : "text-fctext"}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fitness Level */}
      <div>
        <h3 className="text-lg font-bold text-fctext mb-1.5" style={{ fontFamily: "'Playfair Display', serif" }}>
          What's your current fitness level?
        </h3>
        <p className="text-sm text-fcmuted mb-5 font-medium">
          Be honest — this helps match you with the right buddies.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {FITNESS_LEVELS.map(({ value, label, description }) => {
            const selected = formData.fitnessLevel === value;
            return (
              <button
                key={value}
                type="button"
                id={`level-${value}`}
                onClick={() => handleLevel(value)}
                className={`relative flex flex-col items-start p-5 rounded-2xl border text-left transition-all duration-300 overflow-hidden ${
                  selected
                    ? "border-fcprimary bg-[rgba(232,113,90,0.04)] shadow-button"
                    : "border-fcborder bg-fcsurface hover:border-[rgba(232,113,90,0.4)] hover:shadow-card"
                }`}
              >
                {selected && (
                  <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-fcprimary" />
                )}
                <span className={`font-bold mb-1.5 ${selected ? "text-fcprimary pl-2" : "text-fctext"}`}>
                  {label}
                </span>
                <span className={`text-xs leading-relaxed font-medium ${selected ? "text-fctext pl-2" : "text-fcmuted2"}`}>
                  {description}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StepOne;
