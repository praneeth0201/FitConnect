import { useEffect } from "react";
import useNotificationStore from "../store/notificationStore";

const timeAgo = (dateString) => {
  if (!dateString) return '';
  const seconds = Math.floor((new Date() - new Date(dateString)) / 1000);
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  return new Date(dateString).toLocaleDateString();
};

const parsePayload = (payloadString) => {
  try {
    return JSON.parse(payloadString);
  } catch {
    return {};
  }
};

const useNotifications = () => {
  const store = useNotificationStore();

  useEffect(() => {
    store.fetchUnreadCount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatNotification = (notification) => {
    const payload = typeof notification.payload === "string" ? parsePayload(notification.payload) : (notification.payload || {});
    const fromUserName = payload.fromUserName || "Someone";
    let icon = "🔔";
    let title = "New Notification";
    let subtitle = "";

    switch (notification.type) {
      case "MATCH_ACCEPTED":
        icon = "🎉";
        title = "New Fitness Buddy!";
        subtitle = `You and ${fromUserName} are now matched`;
        break;
      case "MATCH_REQUEST":
        icon = "👋";
        title = "New Match Request";
        subtitle = `${fromUserName} wants to be your buddy`;
        break;
      case "NEW_MESSAGE":
        icon = "💬";
        title = "New Message";
        subtitle = `${fromUserName} sent you a message`;
        break;
      default:
        break;
    }

    return {
      icon,
      title,
      subtitle,
      timeAgo: timeAgo(notification.createdAt || new Date().toISOString())
    };
  };

  return {
    ...store,
    formatNotification
  };
};

export default useNotifications;
