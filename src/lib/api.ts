import axios from "axios";
import Cookies from "js-cookie";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = Cookies.get("lms_token");

      console.log(
        "🕵️‍♂️ AXIOS CEK DOMPET COOKIES:",
        token
          ? "Token Ditemukan! Siap Berangkat! 🚀"
          : "KOSONG! Satpam pasti marah! ⛔",
      );

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export default api;
