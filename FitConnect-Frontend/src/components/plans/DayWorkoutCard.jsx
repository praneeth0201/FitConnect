import React from "react";

const DayWorkoutCard = ({ day, weekNumber, onDayClick }) => {
  if (day.isRestDay) {
    return (
      <div className="bg-fcsurface2 border border-fcborder rounded-2xl p-4 flex flex-col h-full opacity-80">
        <div className="text-fcmuted font-medium text-sm mb-auto">
          {day.dayName}
        </div>
        <div className="flex-grow flex items-center justify-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-fcmuted">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
          </svg>
          <span className="text-fcmuted2 font-medium">Rest Day</span>
        </div>
      </div>
    );
  }

  const exerciseCount = day.exercises ? day.exercises.length : 0;

  return (
    <div
      onClick={() => onDayClick(day)}
      className="bg-fcsurface border border-fcborder rounded-2xl p-4 cursor-pointer hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 flex flex-col h-full relative group"
    >
      {/* Top */}
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-bold text-fctext">{day.dayName}</h4>
        {day.estimatedDurationMinutes && (
          <span className="bg-[rgba(232,113,90,0.1)] text-fcprimary text-xs rounded-full px-2 py-0.5 font-bold whitespace-nowrap ml-2">
            {day.estimatedDurationMinutes} min
          </span>
        )}
      </div>

      {/* Middle */}
      <div className="text-sm text-fcmuted mt-1 mb-4 flex-grow font-medium">
        {day.focusArea || "General Workout"}
      </div>

      {/* Bottom */}
      <div className="flex justify-between items-center mt-auto">
        <span className="text-xs text-fcmuted font-semibold">{exerciseCount} exercises</span>
        <span className="text-fcprimary text-xs font-bold group-hover:text-fcdanger transition-colors">
          View Workout →
        </span>
      </div>

      {/* Right side gradient circle */}
      <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-primary rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-sm border-2 border-fcsurface">
        {exerciseCount}
      </div>
    </div>
  );
};

export default DayWorkoutCard;
