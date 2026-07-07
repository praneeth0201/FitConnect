import { useState, useCallback, useEffect } from "react";
import Layout from "../components/layout/Layout";
import BuddyCard from "../components/match/BuddyCard";
import SkeletonCard from "../components/match/SkeletonCard";
import FilterBar from "../components/match/FilterBar";
import EmptyMatchState from "../components/match/EmptyMatchState";
import ToastNotification from "../components/match/ToastNotification";
import useMatches from "../hooks/useMatches";

let toastIdCounter = 0;
const makeToast = (message, type) => ({
  id: ++toastIdCounter,
  message,
  type,
});

const MatchFeedPage = () => {
  const {
    matches,
    filteredMatches,
    onlineStatus,
    filters,
    isLoading,
    error,
    connectingIds,
    connectedIds,
    fetchMatches,
    setFilter,
    clearFilters,
    sendConnect,
    isOnline,
  } = useMatches();

  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type) => {
    const toast = makeToast(message, type);
    setToasts((prev) => [...prev, toast]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== toast.id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleConnect = useCallback(
    async (userId) => {
      try {
        await sendConnect(userId);
        addToast("Connection request sent", "success");
      } catch {
        addToast("Failed to send request", "error");
      }
    },
    [sendConnect, addToast]
  );

  const [isRefreshing, setIsRefreshing] = useState(false);
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchMatches();
    setIsRefreshing(false);
  }, [fetchMatches]);

  const onlineCount = Object.values(onlineStatus).filter(Boolean).length;
  const city = matches[0]?.city || null;
  const hasFilters = Object.values(filters).some((v) => v !== "");

  return (
    <Layout>
      <div className="space-y-6 page-enter relative z-10">
        {/* ── Hero header ─────────────────────────────────────────────────── */}
        <div className="relative overflow-hidden bg-gradient-hero rounded-3xl p-8 sm:p-10 border border-fcborder shadow-card">
          <div className="absolute right-0 bottom-0 w-80 h-80 blob blob-sage opacity-40 transform translate-x-10 translate-y-10" />
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
            <div>
              <h1 className="text-4xl font-black text-fctext mb-2 tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
                Find Your Fitness Buddy
              </h1>
              <p className="text-fcmuted2 text-sm font-medium">
                Discover compatible workout partners near you.
              </p>

              {/* Stats pills */}
              {!isLoading && matches.length > 0 && (
                <div className="flex flex-wrap items-center gap-2.5 mt-5">
                  <span className="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold text-fctext bg-fcsurface border border-fcborder shadow-sm uppercase tracking-wider">
                    {matches.length} Matches
                  </span>
                  {onlineCount > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-fcsuccess bg-[rgba(76,175,132,0.1)] border border-[rgba(76,175,132,0.2)] uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-fcsuccess animate-pulse" />
                      {onlineCount} Online
                    </span>
                  )}
                  {city && (
                    <span className="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold text-fcmuted2 bg-fcsurface border border-fcborder shadow-sm uppercase tracking-wider">
                      Near {city}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Refresh button — text only, no icons */}
            <button
              onClick={handleRefresh}
              disabled={isLoading || isRefreshing}
              className="flex-shrink-0 px-5 py-2.5 rounded-2xl bg-fcsurface border border-fcborder font-bold text-sm text-fctext hover:border-fcprimary hover:text-fcprimary shadow-card transition-all duration-300 disabled:opacity-50"
            >
              {isRefreshing ? "Refreshing..." : "Refresh Matches"}
            </button>
          </div>
        </div>

        {/* ── Filter bar ──────────────────────────────────────────────────── */}
        <FilterBar
          filters={filters}
          onFilterChange={setFilter}
          onClearFilters={clearFilters}
          totalCount={matches.length}
          filteredCount={filteredMatches.length}
        />

        {/* ── Match list ──────────────────────────────────────────────────── */}
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <SkeletonCard key={i} index={i} />
            ))}
          </div>
        ) : error ? (
          <div className="card p-12 border border-fcborder text-center">
            <h2 className="text-2xl font-black text-fctext mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
              Something went wrong
            </h2>
            <p className="text-sm font-medium text-fcmuted mb-8">{error}</p>
            <button onClick={handleRefresh} className="btn-secondary px-6">
              Try Again
            </button>
          </div>
        ) : filteredMatches.length === 0 ? (
          <div className="card border border-fcborder overflow-hidden">
            <EmptyMatchState
              hasMatches={matches.length > 0}
              hasFilters={hasFilters}
              onClearFilters={clearFilters}
            />
          </div>
        ) : (
          <div className="space-y-4">
            {filteredMatches.map((match, i) => (
              <BuddyCard
                key={match.userId}
                match={match}
                onConnect={handleConnect}
                connectingIds={connectingIds}
                connectedIds={connectedIds}
                isOnline={isOnline}
                index={i}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Toast notifications ─────────────────────────────────────────── */}
      <ToastNotification toasts={toasts} onDismiss={dismissToast} />
    </Layout>
  );
};

export default MatchFeedPage;
