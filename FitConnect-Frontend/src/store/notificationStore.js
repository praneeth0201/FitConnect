import { create } from "zustand";
import * as notificationApi from "../api/notificationApi";

const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  isOpen: false,

  fetchUnreadCount: async () => {
    try {
      const response = await notificationApi.getUnreadCount();
      set({ unreadCount: response.data?.count || 0 });
    } catch (error) {
      console.error("Failed to fetch unread count:", error);
    }
  },

  fetchNotifications: async () => {
    set({ isLoading: true });
    try {
      const response = await notificationApi.getUnreadNotifications();
      const notifications = response.data || [];
      set({
        notifications,
        unreadCount: notifications.length,
        isLoading: false
      });
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
      set({ isLoading: false });
    }
  },

  markAllRead: async () => {
    try {
      await notificationApi.markAllAsRead();
      set((state) => ({
        unreadCount: 0,
        notifications: state.notifications.map((n) => ({ ...n, isRead: true }))
      }));
    } catch (error) {
      console.error("Failed to mark notifications as read:", error);
    }
  },

  toggleOpen: () => {
    const { isOpen, notifications, fetchNotifications } = get();
    if (!isOpen && notifications.length === 0) {
      fetchNotifications();
    }
    set({ isOpen: !isOpen });
  },

  addNotification: (notification) => {
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: state.unreadCount + 1
    }));
  },

  clearAll: () => {
    set({ notifications: [], unreadCount: 0, isLoading: false, isOpen: false });
  }
}));

export default useNotificationStore;
