import React from "react";

const ExerciseCard = ({ exercise, index }) => {
  return (
    <div
      className="bg-fcsurface rounded-2xl p-4 border border-fcborder shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 animate-fade-in"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className="flex items-start gap-4">
        {/* Left: exercise number badge */}
        <div className="flex-shrink-0 bg-gradient-primary text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shadow-glow-sm">
          {index + 1}
        </div>

        {/* Middle: Name, Sets x Reps, Rest */}
        <div className="flex-grow">
          <h4 className="font-bold text-fctext">{exercise.name}</h4>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-fcprimary font-semibold text-sm">
              {exercise.sets} sets × {exercise.reps}
            </span>
            <span className="text-fcborder2">•</span>
            <span className="text-fcmuted text-xs">
              Rest: {exercise.restSeconds} seconds
            </span>
          </div>
          
          {/* Bottom: Technique tip */}
          {exercise.techniqueTip && (
            <div className="bg-[rgba(212,146,74,0.08)] border-l-4 border-fcenergy rounded-r-xl px-3 py-2 mt-2 flex items-start gap-2">
              <span className="text-fcenergy flex-shrink-0 text-sm">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 mt-0.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.383a14.406 14.406 0 0 1-3 0M14.25 18v-.192c0-.983.658-1.82 1.508-2.316a7.5 7.5 0 1 0-7.516 0c.85.496 1.508 1.333 1.508 2.316V18" />
                </svg>
              </span>
              <p className="text-xs text-[#9c661b] font-medium">{exercise.techniqueTip}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExerciseCard;
