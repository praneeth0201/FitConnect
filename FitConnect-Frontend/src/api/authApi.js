import axiosInstance from "./axiosInstance";

export const register = (name, email, password) =>
  axiosInstance.post("/api/auth/register", { name, email, password });

export const login = (email, password) =>
  axiosInstance.post("/api/auth/login", { email, password });

export const logout = (token) =>
  axiosInstance.post(
    "/api/auth/logout",
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );

export const refreshToken = (refreshToken) =>
  axiosInstance.post("/api/auth/refresh", { refreshToken });

export const getMe = () => axiosInstance.get("/api/auth/me");
