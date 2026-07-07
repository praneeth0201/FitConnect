import axiosInstance from "./axiosInstance";

export const planApi = {
  generateWorkoutPlan: async () => {
    try {
      const response = await axiosInstance.post("/api/plans/workout/generate");
      return response.data;
    } catch (error) {
      console.error("Error generating workout plan:", error);
      throw error;
    }
  },

  getCurrentWorkoutPlan: async () => {
    try {
      const response = await axiosInstance.get("/api/plans/workout/current");
      return response.data;
    } catch (error) {
      if (error.response && error.response.status === 404) {
        return null; // Return null on 404 as requested
      }
      console.error("Error fetching current workout plan:", error);
      throw error;
    }
  },

  getDayWorkout: async (dayName) => {
    try {
      const response = await axiosInstance.get(`/api/plans/workout/day/${dayName}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching workout for day ${dayName}:`, error);
      throw error;
    }
  },

  completeCurrentWeek: async () => {
    try {
      const response = await axiosInstance.put("/api/plans/workout/complete");
      return response.data;
    } catch (error) {
      console.error("Error completing current week:", error);
      throw error;
    }
  },

  getWorkoutHistory: async () => {
    try {
      const response = await axiosInstance.get("/api/plans/workout/history");
      return response.data;
    } catch (error) {
      console.error("Error fetching workout history:", error);
      throw error;
    }
  }
};

export default planApi;
