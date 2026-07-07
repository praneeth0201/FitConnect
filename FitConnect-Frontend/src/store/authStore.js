import { create } from "zustand";
import { persist } from "zustand/middleware";

const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      isProfileComplete: null,
      // Tracks whether persist middleware has finished rehydrating from localStorage.
      // Start false; set to true in onRehydrateStorage callback below.
      hasHydrated: false,

      setTokens: (token, refreshToken) =>
        set({ token, refreshToken, isAuthenticated: true }),

      setUser: (user) => set({ user }),

      setProfileComplete: (status) => set({ isProfileComplete: status }),

      setHasHydrated: (value) => set({ hasHydrated: value }),

      logout: () =>
        set({
          token: null,
          refreshToken: null,
          user: null,
          isAuthenticated: false,
          isProfileComplete: null,
        }),
    }),
    {
      name: "fitconnect-auth",
      onRehydrateStorage: () => (state) => {
        // Called once rehydration from localStorage is complete.
        state?.setHasHydrated(true);
      },
    }
  )
);

export default useAuthStore;

