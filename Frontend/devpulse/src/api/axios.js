import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000",
  timeout: 20000,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("dp-token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("dp-token");
      localStorage.removeItem("dp-user");
      window.dispatchEvent(new CustomEvent("devpulse:session-expired"));
    }
    return Promise.reject(error);
  }
);

export default API;
