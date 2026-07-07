import axiosInstance from "./axiosInstance";

export const getUnreadNotifications = () =>
  axiosInstance.get("/api/notifications");

export const getUnreadCount = () =>
  axiosInstance.get("/api/notifications/count");

export const markAllAsRead = () =>
  axiosInstance.put("/api/notifications/read");
