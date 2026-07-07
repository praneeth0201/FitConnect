import { GENDERS } from "../../utils/constants";

const MAX_BIO = 500;

const StepThree = ({ formData, onChange }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    onChange(name, value);
  };

  const bioLength = (formData.bio || "").length;

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h3 className="text-lg font-bold text-fctext mb-1.5" style={{ fontFamily: "'Playfair Display', serif" }}>
          Tell us a bit about yourself
        </h3>
        <p className="text-sm text-fcmuted font-medium">
          Help buddies get to know you before they reach out.
        </p>
      </div>

      {/* City */}
      <div>
        <label
          htmlFor="city"
          className="block text-sm font-bold text-fcmuted2 mb-1.5"
        >
          City <span className="text-fcdanger font-extrabold">*</span>
        </label>
        <input
          id="city"
          name="city"
          type="text"
          required
          value={formData.city || ""}
          onChange={handleChange}
          placeholder="e.g. Mumbai, New York, London"
          className="input-field"
        />
      </div>

      {/* Age + Gender row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Age */}
        <div>
          <label
            htmlFor="age"
            className="block text-sm font-bold text-fcmuted2 mb-1.5"
          >
            Age <span className="text-fcdanger font-extrabold">*</span>
          </label>
          <input
            id="age"
            name="age"
            type="number"
            required
            min={16}
            max={80}
            value={formData.age || ""}
            onChange={handleChange}
            placeholder="e.g. 25"
            className="input-field"
          />
          <p className="text-xs text-fcmuted mt-1.5 font-medium">Between 16 and 80</p>
        </div>

        {/* Gender */}
        <div>
          <label
            htmlFor="gender"
            className="block text-sm font-bold text-fcmuted2 mb-1.5"
          >
            Gender
          </label>
          <select
            id="gender"
            name="gender"
            value={formData.gender || ""}
            onChange={handleChange}
            className="input-field cursor-pointer bg-white"
          >
            <option value="" disabled className="text-fcmuted">
              Select gender
            </option>
            {GENDERS.map(({ value, label }) => (
              <option key={value} value={value} className="text-fctext">
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Bio */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="bio"
            className="block text-sm font-bold text-fcmuted2"
          >
            Bio
          </label>
          <span
            className={`text-xs font-bold ${
              bioLength > MAX_BIO - 50
                ? bioLength >= MAX_BIO
                  ? "text-fcdanger"
                  : "text-fcwarning"
                : "text-fcmuted"
            }`}
          >
            {bioLength}/{MAX_BIO}
          </span>
        </div>
        <textarea
          id="bio"
          name="bio"
          rows={4}
          maxLength={MAX_BIO}
          value={formData.bio || ""}
          onChange={handleChange}
          placeholder="Tell potential buddies about your fitness journey, what motivates you, and what you're looking for in a workout partner…"
          className="input-field resize-none scrollbar-thin"
        />
      </div>

      {/* Location hint */}
      <div className="bg-[rgba(107,144,128,0.06)] border border-[rgba(107,144,128,0.15)] rounded-2xl p-4 text-sm flex items-start gap-3 shadow-card">
        <span className="w-1.5 rounded-full bg-fcaccent self-stretch flex-shrink-0" />
        <p className="font-medium text-fcaccent leading-relaxed">
          Precise location (latitude/longitude) can be added later from your
          profile settings for better nearby matching.
        </p>
      </div>
    </div>
  );
};

export default StepThree;
