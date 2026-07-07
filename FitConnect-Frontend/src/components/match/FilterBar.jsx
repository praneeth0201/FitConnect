const GOAL_OPTIONS = [
  { value: "WEIGHT_LOSS", label: "Weight Loss" },
  { value: "MUSCLE_GAIN", label: "Muscle Gain" },
  { value: "ENDURANCE", label: "Endurance" },
  { value: "FLEXIBILITY", label: "Flexibility" },
  { value: "GENERAL_FITNESS", label: "General Fitness" },
];

const LEVEL_OPTIONS = [
  { value: "BEGINNER", label: "Beginner" },
  { value: "INTERMEDIATE", label: "Intermediate" },
  { value: "ADVANCED", label: "Advanced" },
];

const WORKOUT_TYPE_OPTIONS = [
  { value: "STRENGTH", label: "Strength" },
  { value: "CARDIO", label: "Cardio" },
  { value: "YOGA", label: "Yoga" },
  { value: "PILATES", label: "Pilates" },
  { value: "HIIT", label: "HIIT" },
  { value: "CROSSFIT", label: "CrossFit" },
  { value: "SWIMMING", label: "Swimming" },
  { value: "CYCLING", label: "Cycling" },
];

const FilterSelect = ({ id, label, value, onChange, options, placeholder }) => (
  <div className="flex flex-col gap-1 min-w-[130px] flex-1">
    <label
      htmlFor={id}
      className="text-[10px] text-fcmuted2 font-bold uppercase tracking-wider pl-1"
    >
      {label}
    </label>
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="bg-fcsurface border border-fcborder rounded-xl px-3 py-2.5 text-sm font-medium text-fctext focus:outline-none focus:ring-2 focus:ring-[rgba(232,113,90,0.2)] focus:border-fcprimary transition-all duration-200 cursor-pointer shadow-sm"
    >
      <option value="">{placeholder}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </div>
);

const hasActiveFilters = (filters) =>
  Object.values(filters).some((v) => v !== "");

const FilterBar = ({
  filters,
  onFilterChange,
  onClearFilters,
  totalCount = 0,
  filteredCount = 0,
}) => {
  const active = hasActiveFilters(filters);

  return (
    <div className="card p-5">
      <div className="flex flex-col md:flex-row md:items-end gap-5">
        
        {/* Left: label + count */}
        <div className="flex-shrink-0 mb-1 md:mb-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-fcmuted mb-1">
            Active Filters
          </p>
          <p className="text-sm font-medium text-fcmuted2">
            Showing <span className="text-fcprimary font-black text-base">{filteredCount}</span> of <span className="text-fctext font-bold">{totalCount}</span>
          </p>
        </div>

        {/* Divider */}
        <div className="hidden md:block w-px h-10 bg-fcborder mx-1" />

        {/* Right: dropdowns + clear */}
        <div className="flex flex-wrap items-end gap-4 flex-1">
          <FilterSelect
            id="filter-goal"
            label="Goal"
            value={filters.goal}
            onChange={(val) => onFilterChange("goal", val)}
            options={GOAL_OPTIONS}
            placeholder="All Goals"
          />
          <FilterSelect
            id="filter-level"
            label="Level"
            value={filters.level}
            onChange={(val) => onFilterChange("level", val)}
            options={LEVEL_OPTIONS}
            placeholder="All Levels"
          />
          <FilterSelect
            id="filter-workoutType"
            label="Type"
            value={filters.workoutType}
            onChange={(val) => onFilterChange("workoutType", val)}
            options={WORKOUT_TYPE_OPTIONS}
            placeholder="All Types"
          />

          {/* Clear button */}
          {active && (
            <button
              onClick={onClearFilters}
              className="flex items-center text-fcprimary hover:text-[#C8503A] text-sm font-bold pb-2.5 transition-colors duration-200 self-end ml-auto"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilterBar;
