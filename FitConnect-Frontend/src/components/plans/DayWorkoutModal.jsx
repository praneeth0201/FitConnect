import React from "react";
import ExerciseCard from "./ExerciseCard";

const DayWorkoutModal = ({ day, isOpen, onClose, weekNumber }) => {
  if (!isOpen || !day) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      {/* Backdrop click to close */}
      <div className="absolute inset-0" onClick={onClose}></div>

      {/* Center card */}
      <div className="bg-fcsurface rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto animate-scale-in relative z-10 shadow-modal flex flex-col border border-fcborder">
        {/* Header */}
        <div className="bg-gradient-primary p-6 rounded-t-3xl flex-shrink-0 relative overflow-hidden">
          <div className="absolute right-0 bottom-0 w-32 h-32 bg-white opacity-5 rounded-full blur-2xl transform translate-x-10 translate-y-10" />
          
          <h2 className="text-white font-black text-2xl tracking-tight relative z-10">{day.dayName}</h2>
          <p className="text-white/80 font-medium text-sm mt-1 mb-5 relative z-10">{day.focusArea || "General Workout"}</p>
          
          <div className="flex gap-2 relative z-10">
            {day.estimatedDurationMinutes && (
              <span className="bg-white/20 text-white text-xs px-3 py-1.5 rounded-xl font-bold backdrop-blur-md flex items-center gap-1.5 shadow-sm border border-white/10">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
                {day.estimatedDurationMinutes} min
              </span>
            )}
            {day.estimatedCaloriesBurned && (
              <span className="bg-white/20 text-white text-xs px-3 py-1.5 rounded-xl font-bold backdrop-blur-md flex items-center gap-1.5 shadow-sm border border-white/10">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.866 8.21 8.21 0 0 0 3 2.48Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18a3.75 3.75 0 0 0 .495-7.468 5.99 5.99 0 0 0-1.925 3.547 5.975 5.975 0 0 1-2.133-1.001A3.75 3.75 0 0 0 12 18Z" />
                </svg>
                {day.estimatedCaloriesBurned} kcal
              </span>
            )}
          </div>
        </div>

        {/* Exercise list */}
        <div className="p-6 space-y-4 overflow-y-auto flex-grow bg-fcbg">
          {day.exercises && day.exercises.length > 0 ? (
            day.exercises.map((exercise, index) => (
              <ExerciseCard key={exercise.id || index} exercise={exercise} index={index} />
            ))
          ) : (
            <p className="text-fcmuted font-medium text-center py-8">No exercises found for this day.</p>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-fcborder flex-shrink-0 bg-fcsurface">
          <button
            onClick={onClose}
            className="w-full border-2 border-fcborder rounded-xl py-3 text-fctext font-bold hover:bg-fcsurface2 hover:border-fcborder2 transition-all shadow-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default DayWorkoutModal;
