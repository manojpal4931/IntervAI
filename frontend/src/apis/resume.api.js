import api from "../utils/axios";

export const getResume = async () => {
  try {
    const response = await api.get("/api/resume/get-resume");
    return response.data;
  } catch (error) {
    // This prints the exact reason your backend returned a 400
    console.error("Backend error:", error.response?.data || error.message);
    return null;
  }
};