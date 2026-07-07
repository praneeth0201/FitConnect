import React, { useEffect } from "react";
import planApi from "../../api/planApi";

const GeneratingState = ({ setPlanData }) => {
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const updated = await planApi.getCurrentWorkoutPlan();
        if (updated && updated.status !== 'GENERATING') {
          setPlanData(updated);
          clearInterval(interval);
        }
      } catch (error) {
        console.error("Error polling plan status:", error);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [setPlanData]);

  return (
    <div className="bg-gradient-warm rounded-3xl p-10 text-center animate-fade-in border border-[rgba(232,113,90,0.1)] shadow-card">
      <div className="w-24 h-24 mx-auto bg-gradient-primary rounded-[2rem] animate-pulse flex items-center justify-center shadow-glow-primary">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-white">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09l2.846.813-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
        </svg>
      </div>
      
      <h2 className="text-2xl font-black text-fctext mt-8 tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
        Creating Your Personalized Plan
      </h2>
      
      <p className="text-fcmuted text-sm mt-3 max-w-sm mx-auto leading-relaxed">
        Our AI is analyzing your profile and building a progressive workout plan tailored to your goals.
      </p>
      
      <div className="mt-8 flex justify-center items-center gap-1 text-sm font-bold text-fcprimary">
        <span>This takes about 10-15 seconds</span>
        <span className="flex">
          <span className="animate-[bounce_1s_infinite_0ms]">.</span>
          <span className="animate-[bounce_1s_infinite_200ms]">.</span>
          <span className="animate-[bounce_1s_infinite_400ms]">.</span>
        </span>
      </div>
    </div>
  );
};

export default GeneratingState;
