import React from "react";

const CompletedWeekBanner = ({ weekNumber, onGenerateNext, isGenerating }) => {
  return (
    <div className="bg-gradient-sage rounded-3xl p-6 mb-6 shadow-glow-success flex flex-col md:flex-row md:items-center justify-between gap-6 animate-fade-in border border-[rgba(76,175,132,0.2)]">
      <div className="flex items-center gap-5">
        <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-md shadow-sm border border-white/10 flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8 text-white">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
          </svg>
        </div>
        <div>
          <h2 className="text-white font-black text-2xl tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
            Week {weekNumber} Complete!
          </h2>
          <p className="text-white/90 text-sm mt-1 font-medium leading-relaxed">
            You crushed it! Ready for a new challenge?
          </p>
        </div>
      </div>
      
      <button
        onClick={onGenerateNext}
        disabled={isGenerating}
        className="bg-fcsurface text-fcsuccess rounded-2xl px-6 py-3.5 font-bold hover:shadow-card-hover transition-all disabled:opacity-80 disabled:cursor-not-allowed whitespace-nowrap flex items-center justify-center gap-2 shadow-button-sage"
      >
        {isGenerating ? (
          <>
            <div className="w-4 h-4 border-2 border-fcsuccess border-t-transparent rounded-full animate-spin"></div>
            Generating...
          </>
        ) : (
          `Generate Week ${weekNumber + 1} Plan`
        )}
      </button>
    </div>
  );
};

export default CompletedWeekBanner;
