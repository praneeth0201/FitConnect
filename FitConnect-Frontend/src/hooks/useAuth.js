import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import * as authApi from "../api/authApi";
import useAuthStore from "../store/authStore";

const useAuth = () => {
  const { token, user, isAuthenticated, setTokens, setUser, logout: storeLogout } =
    useAuthStore();

  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const clearError = useCallback(() => setError(null), []);

  const login = useCallback(async (email, password) => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await authApi.login(email, password);
      const accessToken  = data.token || data.accessToken;
      const refreshToken = data.refreshToken;
      setTokens(accessToken, refreshToken);

      const { data: meData } = await authApi.getMe();
      setUser(meData);

      return { success: true };
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Invalid email or password. Please try again.";
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, [setTokens, setUser]);

  const register = useCallback(async (name, email, password) => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await authApi.register(name, email, password);
      const accessToken  = data.token || data.accessToken;
      const refreshToken = data.refreshToken;
      setTokens(accessToken, refreshToken);

      const { data: meData } = await authApi.getMe();
      setUser(meData);

      return { success: true };
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Registration failed. Please try again.";
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, [setTokens, setUser]);

  const logout = useCallback(async () => {
    try {
      if (token) await authApi.logout(token);
    } catch (_) {
      // Ignore logout API errors — clear store regardless
    } finally {
      storeLogout();
      navigate("/login", { replace: true });
    }
  }, [token, storeLogout, navigate]);

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    clearError,
    login,
    register,
    logout,
  };
};

export default useAuth;
