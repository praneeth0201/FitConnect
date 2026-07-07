import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dumbbell, Flame, Timer, TrendingUp, Moon, Repeat, CheckCircle, ChevronDown, Sparkles, Activity, Target } from "lucide-react";

// ExerciseRow Component
const ExerciseRow = ({ index, exercise }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.li
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
      className="bg-fcsurface/50 border border-fcborder rounded-xl overflow-hidden mb-3 hover:border-fcprimary/30 transition-colors"
    >
      <button
        className="w-full p-4 flex items-center justify-between text-left cursor-pointer focus:outline-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-4">
          <span className="text-fcprimary font-display font-bold text-lg w-6 text-right">
            {(index + 1).toString().padStart(2, '0')}
          </span>
          <span className="font-semibold text-fctext text-base">{exercise.name || exercise.exerciseName}</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex gap-2">
            <span className="pill bg-fcsurface border-fcborder text-fcmuted2">
              <Repeat className="w-3 h-3" /> {exercise.sets} Sets
            </span>
            <span className="pill bg-fcsurface border-fcborder text-fcmuted2">
              <Dumbbell className="w-3 h-3" /> {exercise.reps}
            </span>
            {exercise.restSeconds != null && (
              <span className="pill bg-fcsurface border-fcborder text-fcmuted2">
                <Timer className="w-3 h-3" /> {exercise.restSeconds}s
              </span>
            )}
          </div>
          <ChevronDown
            className={`w-5 h-5 text-fcmuted transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
          />
        </div>
      </button>

      {/* Mobile pills underneath name when collapsed */}
      <div className="sm:hidden flex gap-2 px-4 pb-3 ml-10 flex-wrap">
        <span className="pill bg-fcsurface border-fcborder text-xs text-fcmuted2">{exercise.sets} Sets</span>
        <span className="pill bg-fcsurface border-fcborder text-xs text-fcmuted2">{exercise.reps}</span>
        {exercise.restSeconds != null && (
          <span className="pill bg-fcsurface border-fcborder text-xs text-fcmuted2">{exercise.restSeconds}s</span>
        )}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 pb-4 ml-10 overflow-hidden"
          >
            <div className="bg-[rgba(232,113,90,0.06)] border border-[rgba(232,113,90,0.15)] rounded-lg p-3 flex items-start gap-2 text-sm text-[#C8503A]">
              <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <p className="font-medium">{exercise.technique || exercise.notes || "Focus on maintaining proper form and controlled movements."}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
};

const WeekPlanView = ({ plan, onCompleteWeek, isCompleting }) => {
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isTipsExpanded, setIsTipsExpanded] = useState(false);

  if (!plan || !plan.planContent) return null;

  const { weekNumber, status, planContent } = plan;
  const { theme, summary, progressionFromLastWeek, days, weeklyTips } = planContent;

  const activeDay = days && days.length > 0 ? days[activeDayIdx] : null;

  const handleCompleteClick = () => {
    setShowConfirm(true);
  };

  const confirmComplete = () => {
    setShowConfirm(false);
    onCompleteWeek();
  };

  // Stats calculation — API uses `restDay` (not `isRestDay`); also treat days with 0 exercises as rest days
  const isRestDay = (d) => d.restDay === true || d.isRestDay === true || (!d.exercises || d.exercises.length === 0);
  const totalExercises = days ? days.reduce((acc, d) => acc + (d.exercises ? d.exercises.length : 0), 0) : 0;
  const trainingDaysCount = days ? days.filter(d => !isRestDay(d)).length : 0;

  return (
    <div className="relative z-10 py-6">
      {/* Ambient Glow Background (scoped to WeekPlanView) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[rgba(232,113,90,0.12)] rounded-[100%] blur-[100px] pointer-events-none -z-10" />

      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center md:text-left mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6"
      >
        <div>
          <h1 className="font-display text-[clamp(3rem,9vw,7rem)] font-bold tracking-tighter leading-none mb-2 text-fctext">
            Week <span className="text-fcprimary">{weekNumber.toString().padStart(2, '0')}</span>
          </h1>

          <h2 className="font-display text-xl md:text-2xl font-medium tracking-tight text-fcmuted2 mb-4">
            {theme}
          </h2>

          <p className="max-w-2xl text-fcmuted leading-relaxed mx-auto md:mx-0">
            {summary}
          </p>
        </div>

        <div className="flex-shrink-0">
          <div className="inline-flex items-center gap-2 rounded-2xl border border-fcborder bg-fcsurface/60 backdrop-blur-sm px-5 py-2.5 shadow-sm">
            <span className="text-fctext font-bold">{trainingDaysCount}/7</span>
            <span className="text-fcmuted font-medium text-sm">Training Days</span>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        {[
          { icon: Dumbbell, label: "Total Exercises", value: totalExercises },
          { icon: Flame, label: "Training Days", value: trainingDaysCount },
          { icon: Timer, label: "Avg Session", value: "60m" },
          { icon: TrendingUp, label: "Progression", value: progressionFromLastWeek ? "Progressive" : "+1-2 reps" }
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.05, duration: 0.5 }}
            className="rounded-xl border border-fcborder bg-fcsurface/60 backdrop-blur-sm p-5 hover:border-fcprimary/40 transition-colors shadow-sm"
          >
            <stat.icon className="w-5 h-5 text-fcprimary mb-3" />
            <div className="text-2xl font-display font-bold text-fctext mb-1 truncate">{stat.value}</div>
            <div className="text-xs text-fcmuted font-medium uppercase tracking-wider">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Day Selector */}
      {days && days.length > 0 && (
        <div className="grid grid-cols-7 gap-2 md:gap-3 mb-8">
          {days.map((day, i) => {
            const isActive = i === activeDayIdx;
            const fallbackDays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
            const dayString = day.dayName || day.day;
            const shortDay = dayString ? dayString.substring(0, 3).toUpperCase() : fallbackDays[i % 7];
            const isDayRest = isRestDay(day);
            
            return (
              <button
                key={dayString || i}
                onClick={() => setActiveDayIdx(i)}
                className={`relative flex flex-col items-center justify-center py-4 rounded-xl border transition-colors cursor-pointer ${isActive
                  ? "bg-fcprimary border-fcprimary text-white shadow-button"
                  : "bg-fcsurface/60 border-fcborder hover:border-fcprimary/40 text-fctext shadow-sm"
                  }`}
              >
                {isDayRest ? (
                  <>
                    <Moon className={`w-5 h-5 mb-1 ${isActive ? "text-white" : "text-fcmuted"}`} />
                    <span className={`text-[10px] font-bold ${isActive ? "text-white/80" : "text-fcmuted"}`}>REST</span>
                  </>
                ) : (
                  <span className="font-display font-bold text-sm md:text-lg leading-none">
                    {shortDay}
                  </span>
                )}

                {isActive && (
                  <motion.div
                    layoutId="dayPill"
                    className="absolute -bottom-1.5 w-8 h-1 bg-fcprimary rounded-full shadow-glow-sm"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Day Detail Panel */}
      {activeDay && (
        <div className="bg-fcsurface rounded-3xl border border-fcborder shadow-card p-6 md:p-8 mb-12 min-h-[400px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeDay.dayName || activeDay.day || activeDayIdx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
            >
              <div className="mb-8">
                <span className="text-fcprimary uppercase tracking-widest text-xs font-bold">
                  {activeDay.dayName || activeDay.day || "Training Day"}
                </span>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-2">
                  <div>
                    <h3 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-fctext">
                      {activeDay.focusArea || activeDay.focus || "General Workout"}
                    </h3>
                    <p className="text-fcmuted font-medium mt-1">{activeDay.tag || "Full Body"}</p>
                  </div>
                  {!(activeDay.isRestDay === true || activeDay.isRestDay === "true") && (activeDay.estimatedDurationMinutes || activeDay.estimatedDuration) && (
                    <div className="pill bg-[rgba(232,113,90,0.08)] border-none text-fcprimary">
                      <Timer className="w-4 h-4" />
                      {activeDay.estimatedDurationMinutes || activeDay.estimatedDuration} {activeDay.estimatedDurationMinutes ? "min" : ""}
                    </div>
                  )}
                </div>
              </div>

              {(isRestDay(activeDay)) ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-16 h-16 rounded-full bg-fcsurface2 flex items-center justify-center mb-6">
                    <Moon className="w-8 h-8 text-fcmuted" />
                  </div>
                  <h4 className="font-display text-2xl font-bold text-fctext mb-2">
                    Recover. Rebuild. Return stronger.
                  </h4>
                  <p className="text-fcmuted max-w-md mx-auto">
                    Take this day to hydrate, stretch, and let your muscles repair. Growth happens when you rest.
                  </p>
                </div>
              ) : activeDay.exercises && activeDay.exercises.length > 0 ? (
                <ol className="space-y-0">
                  {activeDay.exercises.map((ex, idx) => (
                    <ExerciseRow key={(ex.name || ex.exerciseName) + idx} index={idx} exercise={ex} />
                  ))}
                </ol>
              ) : (
                <div className="py-10 text-center text-fcmuted font-medium">No exercises available for this day.</div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Progression and Tips Section */}
      <div className="space-y-6 mb-12">
        {/* Progression Note */}
        {progressionFromLastWeek && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative overflow-hidden rounded-3xl border border-fcprimary/30 bg-gradient-to-br from-[rgba(232,113,90,0.08)] to-fcsurface p-6 md:p-8 flex flex-col justify-between"
          >
            <Target className="absolute -right-4 -bottom-4 w-32 h-32 text-fcprimary opacity-5 pointer-events-none" />

            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2 text-fcprimary">
                <TrendingUp className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Progression Note</span>
              </div>
              <h4 className="font-display text-2xl font-bold text-fctext mb-3">
                Compared to Last Week
              </h4>
              <p className="text-fctext/80 font-medium text-sm md:text-base leading-relaxed">
                {progressionFromLastWeek}
              </p>
            </div>
          </motion.div>
        )}

        {/* Weekly Tips */}
        {weeklyTips && weeklyTips.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-fcsurface rounded-3xl border border-fcborder shadow-card overflow-hidden"
          >
            <button
              className="w-full p-6 md:p-8 flex items-center justify-between focus:outline-none cursor-pointer"
              onClick={() => setIsTipsExpanded(!isTipsExpanded)}
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-fcprimary" />
                <h3 className="font-display text-xl font-bold text-fctext">Weekly Tips</h3>
              </div>
              <ChevronDown
                className={`w-6 h-6 text-fcmuted transition-transform duration-300 ${isTipsExpanded ? "rotate-180" : ""}`}
              />
            </button>

            <AnimatePresence>
              {isTipsExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-6 pb-6 md:px-8 md:pb-8 border-t border-fcborder/50"
                >
                  <div className="space-y-4 mt-6">
                    {weeklyTips.map((tip, i) => (
                      <div key={i} className="flex gap-4">
                        <span className="font-display font-bold text-fcprimary opacity-80 mt-0.5 flex-shrink-0">
                          0{i + 1}
                        </span>
                        <p className="text-fctext font-medium text-sm md:text-base leading-relaxed">
                          {tip}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Complete Week button */}
      {status === "READY" && (
        <div className="mb-12">
          {!showConfirm ? (
            <button
              onClick={handleCompleteClick}
              disabled={isCompleting}
              className="w-full bg-gradient-primary text-white rounded-2xl py-4 font-bold text-lg shadow-button hover:shadow-card-active transition-all disabled:opacity-70 flex justify-center items-center gap-2"
            >
              {isCompleting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Completing...
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  Complete This Week
                </>
              )}
            </button>
          ) : (
            <div className="bg-fcsurface border border-fcborder rounded-2xl p-6 shadow-card animate-fade-in text-center">
              <h4 className="font-bold text-fctext text-lg mb-2">Are you sure?</h4>
              <p className="font-medium text-fcmuted mb-6">
                Mark week {weekNumber} as complete? This will unlock your next week's plan.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 py-3.5 bg-fcsurface2 text-fctext rounded-xl font-bold border border-fcborder hover:bg-fcsurface3 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmComplete}
                  className="flex-1 py-3.5 bg-fcprimary text-white rounded-xl font-bold hover:bg-[#D65745] shadow-button transition-colors cursor-pointer"
                >
                  Yes, Complete It!
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="border-t border-fcborder pt-8 pb-12 flex items-center justify-center text-xs font-bold uppercase tracking-widest text-fcmuted">
        <span>Stay consistent.</span>
      </div>

    </div>
  );
};

export default WeekPlanView;
