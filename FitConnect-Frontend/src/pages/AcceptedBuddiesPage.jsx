import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/layout/Layout";
import AcceptedBuddyCard from "../components/match/AcceptedBuddyCard";
import SkeletonCard from "../components/match/SkeletonCard";
import * as matchApi from "../api/matchApi";
import * as userApi from "../api/userApi";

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

const AcceptedBuddiesPage = () => {
  const [buddies, setBuddies] = useState([]);
  const [onlineStatus, setOnlineStatus] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await matchApi.getAcceptedBuddies();
        const data = response.data || [];
        setBuddies(data);

        // Extract user IDs to fetch online status
        const userIds = data.map(b => b.user?.id || b.toUser?.id || b.fromUser?.id || b.userId).filter(Boolean);
        if (userIds.length > 0) {
          try {
            const statusRes = await userApi.getBulkOnlineStatus(userIds);
            setOnlineStatus(statusRes.data || {});
          } catch (statusError) {
            console.error("Failed to load online status", statusError);
          }
        }
      } catch (error) {
        console.error("Failed to fetch accepted buddies", error);
        showToast("Failed to load buddies. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const onlineCount = buddies.filter(b => {
    const uid = b.user?.id || b.toUser?.id || b.fromUser?.id || b.userId;
    return onlineStatus[uid];
  }).length;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
        {/* Header */}
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-8 mb-6 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black text-gray-900 mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
                My Fitness Buddies 💪
              </h1>
              <p className="text-gray-600 font-medium text-sm">
                Your confirmed workout partners
              </p>
            </div>
            {!isLoading && buddies.length > 0 && (
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full font-bold text-sm shadow-sm inline-flex items-center justify-center">
                  {buddies.length} buddies
                </div>
                <div className="bg-green-100 text-green-700 px-4 py-2 rounded-full font-bold text-sm shadow-sm inline-flex items-center justify-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  {onlineCount} online now
                </div>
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
        ) : buddies.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center shadow-sm animate-fade-in mt-6">
            <div className="text-5xl mb-4">💪</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Buddies Yet</h3>
            <p className="text-gray-500 mb-6 max-w-sm mx-auto text-sm">
              Start connecting with fitness partners to build your buddy list
            </p>
            <Link
              to="/matches"
              className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold py-2.5 px-6 rounded-xl shadow-md hover:shadow-lg transition-all inline-block"
            >
              Find Buddies
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {buddies.map((buddy, index) => {
              const id = buddy.id || buddy.matchId;
              const uid = buddy.user?.id || buddy.toUser?.id || buddy.fromUser?.id || buddy.userId;
              const isOnline = !!onlineStatus[uid];
              
              return (
                <AcceptedBuddyCard
                  key={id}
                  match={buddy}
                  isOnline={isOnline}
                  index={index}
                />
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AcceptedBuddiesPage;
