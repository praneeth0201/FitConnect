import React from "react";

const NoPlanState = ({ onGenerate, isGenerating }) => {
  return (
    <div className="bg-fcsurface rounded-3xl p-10 text-center border border-fcborder shadow-card flex flex-col items-center justify-center min-h-[60vh] animate-fade-in relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-[rgba(232,113,90,0.03)] rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      
      {/* Large gradient icon */}
      <div className="bg-gradient-primary w-24 h-24 rounded-[2rem] mx-auto flex items-center justify-center shadow-glow-primary mb-8 relative z-10">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-white">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
        </svg>
      </div>

      <h2 className="text-3xl font-black text-fctext mt-2 tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
        Start Your Fitness Journey
      </h2>
      
      <p className="text-fcmuted font-medium text-sm mt-3 max-w-sm mx-auto mb-10 leading-relaxed">
        Generate your personalized week 1 workout plan powered by AI
      </p>

      {/* Feature pills row */}
      <div className="flex flex-wrap justify-center gap-3 mb-10 relative z-10">
        <span className="bg-[rgba(232,113,90,0.08)] text-fcprimary rounded-xl px-4 py-2 text-xs font-bold border border-[rgba(232,113,90,0.15)] flex items-center gap-1.5 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
          </svg>
          7-Day Plan
        </span>
        <span className="bg-[rgba(107,144,128,0.08)] text-fcaccent rounded-xl px-4 py-2 text-xs font-bold border border-[rgba(107,144,128,0.15)] flex items-center gap-1.5 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672 13.684 16.6m0 0-2.51 2.225.569-9.47 5.227 7.917-3.286-.672ZM12 2.25V4.5m5.834.166-1.591 1.591M20.25 10.5H18M7.757 14.743l-1.59 1.59M6 10.5H3.75m4.007-4.243-1.59-1.59" />
          </svg>
          Goal-Focused
        </span>
        <span className="bg-[rgba(212,146,74,0.08)] text-fcenergy rounded-xl px-4 py-2 text-xs font-bold border border-[rgba(212,146,74,0.15)] flex items-center gap-1.5 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
          </svg>
          Progressive
        </span>
      </div>

      <button
        onClick={onGenerate}
        disabled={isGenerating}
        className="bg-gradient-primary text-white rounded-2xl px-8 py-4 font-bold text-lg shadow-button hover:shadow-card-active transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2 relative z-10"
      >
        {isGenerating ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            Generating your plan...
          </>
        ) : (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09l2.846.813-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
            </svg>
            Generate My Week 1 Plan
          </>
        )}
      </button>
      
      <p className="text-xs text-fcborder2 mt-5 font-bold tracking-widest uppercase relative z-10">
        Powered by AI
      </p>
    </div>
  );
};

export default NoPlanState;
