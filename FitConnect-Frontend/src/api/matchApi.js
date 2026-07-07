import axiosInstance from "./axiosInstance";

export const getTopMatches = () =>
  axiosInstance.get("/api/matches");

export const sendConnectRequest = (userId) =>
  axiosInstance.post(`/api/matches/${userId}/request`);

export const respondToMatch = (matchId, status) =>
  axiosInstance.put(`/api/matches/${matchId}/respond`, { status });

export const getAcceptedBuddies = () =>
  axiosInstance.get("/api/matches/accepted");

export const getIncomingRequests = () =>
  axiosInstance.get("/api/matches/incoming");
