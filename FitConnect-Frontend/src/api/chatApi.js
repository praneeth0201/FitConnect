import axiosInstance from './axiosInstance';

export const chatApi = {
  getChatHistory: async (matchId) => {
    const response = await axiosInstance.get(`/api/chat/${matchId}/history`);
    return response.data;
  },

  getUnreadCount: async (matchId) => {
    const response = await axiosInstance.get(`/api/chat/${matchId}/unread-count`);
    return response.data;
  }
};
