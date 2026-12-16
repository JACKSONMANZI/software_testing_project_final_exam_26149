import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
  headers: { "Content-Type": "application/json" }
});

export const getErrorMessage = (error) => {
  const data = error?.response?.data;
  if (typeof data === "string") return data;
  if (data?.message) return data.message;
  if (error?.message === "Network Error") {
    return "Cannot reach the API. Check that Spring Boot is running and CORS allows this frontend.";
  }
  return "Something went wrong. Please try again.";
};

export default api;
