import axiosInstance from "./axiosInstance";

export const getMe = () => axiosInstance.get("/api/users/me");

export const updateMe = (data) => axiosInstance.put("/api/users/me", data);

export const sendHeartbeat = () => axiosInstance.post("/api/users/heartbeat");

// Returns { [userId]: boolean } map of online status for a list of user IDs
export const getBulkOnlineStatus = (userIds) =>
  axiosInstance.post("/api/users/online-status", userIds);

export const checkOnline = (userId) =>
  axiosInstance.get(`/api/users/${userId}/online`);

