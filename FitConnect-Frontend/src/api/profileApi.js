import axiosInstance from "./axiosInstance";

export const createProfile = (profileData) =>
  axiosInstance.post("/api/profile", profileData);

export const updateProfile = (profileData) =>
  axiosInstance.put("/api/profile", profileData);

export const getMyProfile = () => axiosInstance.get("/api/profile/me");

export const getProfileByUserId = (userId) =>
  axiosInstance.get(`/api/profile/${userId}`);

export const searchProfiles = (city, goal, level) =>
  axiosInstance.get("/api/profile/search", {
    params: { city, goal, level },
  });

export const isProfileComplete = () =>
  axiosInstance.get("/api/profile/complete-status");
