import { create } from "zustand";
import * as matchApi from "../api/matchApi";
import { getBulkOnlineStatus } from "../api/userApi";

const useMatchStore = create((set, get) => ({
  // ── State ─────────────────────────────────────────────────────────────────
  matches: [],
  filteredMatches: [],
  onlineStatus: {},
  filters: { goal: "", level: "", workoutType: "" },
  isLoading: false,
  error: null,
  connectingIds: new Set(),
  connectedIds: new Set(),

  // ── Actions ───────────────────────────────────────────────────────────────

  fetchMatches: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await matchApi.getTopMatches();
      const matches = Array.isArray(data) ? data : [];
      set({ matches, filteredMatches: matches, isLoading: false });

      // Fetch online status for all returned users in one call
      const userIds = matches.map((m) => m.userId).filter(Boolean);
      if (userIds.length > 0) {
        get().fetchOnlineStatus(userIds);
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to load matches. Please try again.";
      set({ error: message, isLoading: false });
    }
  },

  fetchOnlineStatus: async (userIds) => {
    try {
      const { data } = await getBulkOnlineStatus(userIds);
      set({ onlineStatus: data || {} });
    } catch {
      // Non-critical — don't surface this error to the user
    }
  },

  setFilter: (key, value) => {
    set((state) => ({ filters: { ...state.filters, [key]: value } }));
    get().applyFilters();
  },

  applyFilters: () => {
    const { matches, filters } = get();
    let filtered = [...matches];

    if (filters.goal) {
      filtered = filtered.filter((m) => m.fitnessGoal === filters.goal);
    }
    if (filters.level) {
      filtered = filtered.filter((m) => m.fitnessLevel === filters.level);
    }
    if (filters.workoutType) {
      filtered = filtered.filter((m) =>
        m.workoutTypes?.includes(filters.workoutType)
      );
    }

    set({ filteredMatches: filtered });
  },

  clearFilters: () => {
    set((state) => ({
      filters: { goal: "", level: "", workoutType: "" },
      filteredMatches: state.matches,
    }));
  },

  sendConnect: async (userId) => {
    // Add to connectingIds (immutable Set copy)
    set((state) => ({
      connectingIds: new Set([...state.connectingIds, userId]),
    }));

    try {
      await matchApi.sendConnectRequest(userId);
      set((state) => {
        const nextConnecting = new Set(state.connectingIds);
        nextConnecting.delete(userId);
        return {
          connectingIds: nextConnecting,
          connectedIds: new Set([...state.connectedIds, userId]),
        };
      });
    } catch (err) {
      set((state) => {
        const nextConnecting = new Set(state.connectingIds);
        nextConnecting.delete(userId);
        return { connectingIds: nextConnecting };
      });
      throw err;
    }
  },

  setMatchSent: (userId) => {
    set((state) => ({
      connectedIds: new Set([...state.connectedIds, userId]),
    }));
  },
}));

export default useMatchStore;
