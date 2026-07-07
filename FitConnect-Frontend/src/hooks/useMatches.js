import { useEffect, useCallback } from "react";
import useMatchStore from "../store/matchStore";

const useMatches = () => {
  const store = useMatchStore();

  // Only fetch on mount if the list is still empty (prevents refetch on nav back)
  useEffect(() => {
    if (store.matches.length === 0) {
      store.fetchMatches();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Helper: check if a specific user is currently online
  const isOnline = useCallback(
    (userId) => Boolean(store.onlineStatus[userId]),
    [store.onlineStatus]
  );

  return {
    // State
    matches: store.matches,
    filteredMatches: store.filteredMatches,
    onlineStatus: store.onlineStatus,
    filters: store.filters,
    isLoading: store.isLoading,
    error: store.error,
    connectingIds: store.connectingIds,
    connectedIds: store.connectedIds,

    // Actions
    fetchMatches: store.fetchMatches,
    fetchOnlineStatus: store.fetchOnlineStatus,
    setFilter: store.setFilter,
    applyFilters: store.applyFilters,
    clearFilters: store.clearFilters,
    sendConnect: store.sendConnect,
    setMatchSent: store.setMatchSent,

    // Helpers
    isOnline,
  };
};

export default useMatches;
