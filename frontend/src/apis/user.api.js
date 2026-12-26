

import api from "./api";

export const getCurrentUser = async () => {
  try {

    const response = await api.get((import.meta.env.VITE_BACKEND_URL || "http://localhost:8000") + "/api/me", {
      withCredentials: true
    });



    return response.data;

  } catch (error) {

    console.log(error);

    return null;
  }
}

export const useCoins =async(data)=>{
  try {
    const response = await api.post("/api/auth/use-Coins",data)
    console.log(response.data)
      return response.data
  } catch (error) {
    console.log(error)
  
    throw error;
  }
}
