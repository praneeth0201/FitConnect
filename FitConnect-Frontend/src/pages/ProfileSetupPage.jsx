import { useState } from "react";
import { useNavigate } from "react-router-dom";
import StepOne from "../components/profile/StepOne";
import StepTwo from "../components/profile/StepTwo";
import StepThree from "../components/profile/StepThree";
import * as profileApi from "../api/profileApi";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ErrorMessage from "../components/common/ErrorMessage";
import useAuthStore from "../store/authStore";

const TOTAL_STEPS = 3;

const STEP_META = [
  { title: "Your Goals",    subtitle: "Tell us what you're training for" },
  { title: "Your Schedule", subtitle: "When and how you like to work out" },
  { title: "About You",     subtitle: "Help buddies get to know you" },
];

// Step indicator — text + colored circles, no icons
const StepIndicator = ({ current, total }) => (
  <div className="flex items-center justify-center gap-2 mb-10">
    {Array.from({ length: total }).map((_, i) => {
      const step   = i + 1;
      const done   = step < current;
      const active = step === current;
      return (
        <div key={step} className="flex items-center gap-2">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
              done
                ? "bg-fcaccent text-white shadow-button-sage scale-95"
                : active
                ? "bg-fcprimary text-white shadow-button ring-4 ring-[rgba(232,113,90,0.15)] scale-110"
                : "bg-fcsurface2 text-fcmuted border border-fcborder"
            }`}
          >
            {done ? "✓" : step}
          </div>
          {step < total && (
            <div
              className={`h-0.5 w-12 sm:w-24 rounded-full transition-all duration-500 ${
                done ? "bg-fcaccent" : "bg-fcborder"
              }`}
            />
          )}
        </div>
      );
    })}
  </div>
);

const ProfileSetupPage = () => {
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading,   setIsLoading]   = useState(false);
  const [error,       setError]       = useState(null);

  const [formData, setFormData] = useState({
    fitnessGoal:   "",
    fitnessLevel:  "",
    workoutDays:   [],
    preferredTime: "",
    workoutTypes:  [],
    gender:        "",
    city:          "",
    latitude:      null,
    longitude:     null,
    bio:           "",
    age:           "",
  });

  const updateField = (field, value) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const validateStep = (step) => {
    switch (step) {
      case 1:
        if (!formData.fitnessGoal)  return "Please select a fitness goal.";
        if (!formData.fitnessLevel) return "Please select your fitness level.";
        return null;
      case 2:
        if (!formData.workoutDays.length)  return "Please select at least one workout day.";
        if (!formData.preferredTime)       return "Please select a preferred workout time.";
        if (!formData.workoutTypes.length) return "Please select at least one workout type.";
        return null;
      case 3:
        if (!formData.city) return "City is required.";
        if (!formData.age)  return "Age is required.";
        if (Number(formData.age) < 16 || Number(formData.age) > 80)
          return "Age must be between 16 and 80.";
        return null;
      default:
        return null;
    }
  };

  const handleNext = () => {
    const err = validateStep(currentStep);
    if (err) { setError(err); return; }
    setError(null);
    setCurrentStep((s) => s + 1);
  };

  const handleBack = () => {
    setError(null);
    setCurrentStep((s) => s - 1);
  };

  const setProfileComplete = useAuthStore((s) => s.setProfileComplete);

  const handleSubmit = async () => {
    const err = validateStep(3);
    if (err) { setError(err); return; }
    setError(null);
    setIsLoading(true);
    try {
      const payload = {
        ...formData,
        age: formData.age ? Number(formData.age) : null,
        latitude:  formData.latitude  || null,
        longitude: formData.longitude || null,
      };
      await profileApi.createProfile(payload);
      setProfileComplete(true);
      navigate("/dashboard", { replace: true });
    } catch (apiErr) {
      setError(apiErr.response?.data?.message || "Failed to save your profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const meta = STEP_META[currentStep - 1];

  return (
    <div className="min-h-screen bg-gradient-warm px-4 py-10 relative overflow-hidden flex items-start justify-center">
      {/* Blobs */}
      <div className="absolute top-1/4 left-10 w-72 h-72 blob blob-coral animate-float" />
      <div className="absolute bottom-1/4 right-10 w-80 h-80 blob blob-sage animate-float-delayed" />

      <div className="relative max-w-2xl w-full mx-auto z-10 mt-4">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-primary shadow-button mb-4">
            <span className="text-white font-black text-sm">FC</span>
          </div>
          <h1
            className="text-3xl font-black text-fctext tracking-tight"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Profile Setup
          </h1>
          <p className="text-fcmuted mt-1.5 text-sm font-medium">
            Step {currentStep} of {TOTAL_STEPS} — {meta.subtitle}
          </p>
        </div>

        <div className="card p-6 sm:p-10 animate-slide-up">
          <StepIndicator current={currentStep} total={TOTAL_STEPS} />

          <h2
            className="text-2xl font-black text-fctext mb-7"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {meta.title}
          </h2>

          {error && <div className="mb-6"><ErrorMessage message={error} /></div>}

          {currentStep === 1 && <StepOne  formData={formData} onChange={updateField} />}
          {currentStep === 2 && <StepTwo  formData={formData} onChange={updateField} />}
          {currentStep === 3 && <StepThree formData={formData} onChange={updateField} />}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-10 pt-6 border-t border-fcborder">
            {currentStep > 1 ? (
              <button
                id="setup-back-btn"
                type="button"
                onClick={handleBack}
                disabled={isLoading}
                className="btn-secondary"
              >
                ← Back
              </button>
            ) : (
              <div />
            )}

            {currentStep < TOTAL_STEPS ? (
              <button
                id="setup-next-btn"
                type="button"
                onClick={handleNext}
                className="btn-primary"
              >
                Next →
              </button>
            ) : (
              <button
                id="setup-complete-btn"
                type="button"
                onClick={handleSubmit}
                disabled={isLoading}
                className="btn-primary flex items-center gap-2"
              >
                {isLoading ? (
                  <>
                    <LoadingSpinner size="sm" />
                    <span>Saving…</span>
                  </>
                ) : (
                  "Complete Setup"
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSetupPage;
