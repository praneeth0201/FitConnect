import { useState, useEffect, useCallback } from "react";
import * as profileApi from "../api/profileApi";

const useProfile = () => {
  const [profile, setProfile]     = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]         = useState(null);

  const fetchProfile = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await profileApi.getMyProfile();
      setProfile(data);
    } catch (err) {
      if (err.response?.status !== 404) {
        setError(
          err.response?.data?.message || "Failed to load profile."
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const createProfile = useCallback(async (profileData) => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await profileApi.createProfile(profileData);
      setProfile(data);
      return { success: true, data };
    } catch (err) {
      const message =
        err.response?.data?.message || "Failed to create profile.";
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async (profileData) => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await profileApi.updateProfile(profileData);
      setProfile(data);
      return { success: true, data };
    } catch (err) {
      const message =
        err.response?.data?.message || "Failed to update profile.";
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const isComplete = Boolean(profile?.isProfileComplete);

  return {
    profile,
    isLoading,
    error,
    createProfile,
    updateProfile,
    isComplete,
    refetch: fetchProfile,
  };
};

export default useProfile;
