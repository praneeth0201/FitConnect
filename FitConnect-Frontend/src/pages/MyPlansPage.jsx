import React, { useState, useEffect } from "react";
import Layout from "../components/layout/Layout";
import planApi from "../api/planApi";
import ToastNotification from "../components/match/ToastNotification";
import GeneratingState from "../components/plans/GeneratingState";
import NoPlanState from "../components/plans/NoPlanState";
import CompletedWeekBanner from "../components/plans/CompletedWeekBanner";
import WeekPlanView from "../components/plans/WeekPlanView";

const SkeletonCard = () => (
  <div className="bg-fcsurface rounded-2xl p-4 border border-fcborder shadow-card animate-pulse h-32">
    <div className="h-4 bg-fcsurface3 rounded w-1/3 mb-4"></div>
    <div className="h-4 bg-fcsurface3 rounded w-1/2 mb-4"></div>
    <div className="mt-auto flex justify-between">
      <div className="h-3 bg-fcsurface3 rounded w-1/4"></div>
      <div className="h-3 bg-fcsurface3 rounded w-1/4"></div>
    </div>
  </div>
);

const MyPlansPage = () => {
  const [planData, setPlanData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [activeTab, setActiveTab] = useState("workout");
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCurrentPlan();
  }, []);

  const fetchCurrentPlan = async () => {
    try {
      setIsLoading(true);
      const data = await planApi.getCurrentWorkoutPlan();
      setPlanData(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load workout plan.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGeneratePlan = async () => {
    try {
      setIsGenerating(true);
      const data = await planApi.generateWorkoutPlan();
      setPlanData(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to generate workout plan.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCompleteWeek = async () => {
    try {
      setIsCompleting(true);
      const data = await planApi.completeCurrentWeek();
      setPlanData(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to complete week.");
    } finally {
      setIsCompleting(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto page-enter relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <h1 className="text-3xl font-black text-fctext tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
            My Plans
          </h1>

          {/* Tab bar */}
          <div className="bg-fcsurface rounded-2xl p-1.5 shadow-sm border border-fcborder inline-flex">
            <button
              onClick={() => setActiveTab("workout")}
              className={`rounded-xl px-6 py-2.5 font-bold transition-all flex items-center gap-2 ${
                activeTab === "workout"
                  ? "bg-gradient-primary text-white shadow-button cursor-pointer"
                  : "text-fcmuted hover:text-fctext hover:bg-fcsurface2 cursor-pointer"
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
              </svg>
              Workout
            </button>
            <button
              onClick={() => setActiveTab("diet")}
              className={`rounded-xl px-6 py-2.5 font-bold transition-all flex items-center gap-2 ${
                activeTab === "diet"
                  ? "bg-gradient-sage text-white shadow-button-sage cursor-pointer"
                  : "text-fcmuted hover:text-fctext hover:bg-fcsurface2 cursor-pointer"
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
              </svg>
              Diet
            </button>
          </div>
        </div>

        {error && (
          <ToastNotification
            message={error}
            type="error"
            onClose={() => setError(null)}
          />
        )}

        {/* Tab Content */}
        {activeTab === "workout" ? (
          <div>
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                {[...Array(7)].map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : !planData ? (
              <NoPlanState onGenerate={handleGeneratePlan} isGenerating={isGenerating} />
            ) : planData.status === "GENERATING" ? (
              <GeneratingState setPlanData={setPlanData} />
            ) : (
              <div>
                {planData.status === "COMPLETED" && (
                  <CompletedWeekBanner
                    weekNumber={planData.weekNumber}
                    onGenerateNext={handleGeneratePlan}
                    isGenerating={isGenerating}
                  />
                )}
                <WeekPlanView
                  plan={planData}
                  onCompleteWeek={handleCompleteWeek}
                  isCompleting={isCompleting}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="bg-fcsurface rounded-3xl p-10 text-center border border-fcborder shadow-card flex flex-col items-center justify-center min-h-[60vh] animate-fade-in relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[rgba(107,144,128,0.03)] rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2 pointer-events-none" />
            
            <div className="bg-gradient-sage w-24 h-24 rounded-[2rem] mx-auto flex items-center justify-center shadow-glow-accent mb-8 relative z-10">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-white">
                <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
              </svg>
            </div>
            
            <h2 className="text-3xl font-black text-fctext mt-2 tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
              Diet Plan
            </h2>
            <p className="text-fcmuted font-medium text-sm mt-3 max-w-sm mx-auto mb-10 leading-relaxed relative z-10">
              AI-powered personalized diet plans based on your fitness goals
            </p>
            <span className="bg-[rgba(107,144,128,0.08)] text-fcaccent rounded-xl px-6 py-2.5 text-sm font-bold border border-[rgba(107,144,128,0.15)] shadow-sm relative z-10">
              Coming Soon
            </span>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default MyPlansPage;
