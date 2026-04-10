import axios from "axios";
import Cookies from "js-cookie";
import { TOKEN_KEY } from "@/constants";

const api = axios.create({
  // KITA KUNCI MATI KE LOKAL SEMENTARA!
  baseURL: "http://localhost:5000",
  headers: { "Content-Type": "application/json" },
});

// PINTU KELUAR: Selalu bawa Token dari Cookies
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = Cookies.get(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Catatan: Interceptor Error yang menendang paksa (window.location) SAYA HAPUS dulu
// agar kita bisa melihat error aslinya jika ada yang salah.

export default api;
