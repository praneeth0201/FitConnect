import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/layout/Layout";
import IncomingRequestCard from "../components/match/IncomingRequestCard";
import SkeletonCard from "../components/match/SkeletonCard";
import * as matchApi from "../api/matchApi";

const showToast = (message) => {
  const toast = document.createElement("div");
  toast.className = "fixed bottom-5 right-5 bg-gray-900 text-white px-4 py-3 rounded-xl shadow-xl z-[100] animate-fade-in text-sm font-medium";
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.classList.replace("animate-fade-in", "animate-fade-out");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
};

const IncomingRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const response = await matchApi.getIncomingRequests();
        setRequests(response.data || []);
      } catch (error) {
        console.error("Failed to fetch incoming requests", error);
        showToast("Failed to load requests. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchRequests();
  }, []);

  const handleAccept = async (matchId, name) => {
    await matchApi.respondToMatch(matchId, "ACCEPTED");
    showToast(`🎉 You're now fitness buddies with ${name}!`);
    setTimeout(() => {
      setRequests((prev) => prev.filter((req) => (req.id || req.matchId) !== matchId));
    }, 1000);
  };

  const handleDecline = async (matchId) => {
    await matchApi.respondToMatch(matchId, "REJECTED");
    setTimeout(() => {
      setRequests((prev) => prev.filter((req) => (req.id || req.matchId) !== matchId));
    }, 300);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
        {/* Header */}
        <div className="bg-gradient-to-br from-indigo-50 to-violet-50 rounded-2xl p-8 mb-6 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black text-gray-900 mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
                Incoming Requests 👋
              </h1>
              <p className="text-gray-600 font-medium text-sm">
                People who want to be your fitness buddy
              </p>
            </div>
            {!isLoading && requests.length > 0 && (
              <div className="bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full font-bold text-sm shadow-sm inline-flex w-fit">
                {requests.length} pending requests
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="space-y-4">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : requests.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center shadow-sm animate-fade-in mt-6">
            <div className="text-5xl mb-4">👋</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Pending Requests</h3>
            <p className="text-gray-500 mb-6 max-w-sm mx-auto text-sm">
              When someone wants to connect with you, they'll appear here
            </p>
            <Link
              to="/matches"
              className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold py-2.5 px-6 rounded-xl shadow-md hover:shadow-lg transition-all inline-block"
            >
              Find Buddies
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request, index) => {
              const id = request.id || request.matchId;
              return (
                <IncomingRequestCard
                  key={id}
                  match={request}
                  index={index}
                  onAccept={handleAccept}
                  onDecline={handleDecline}
                />
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default IncomingRequestsPage;
