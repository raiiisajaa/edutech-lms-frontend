import axios from "axios";
import Cookies from "js-cookie";

// ==========================================================================
// 1. INISIALISASI INSTANCE & KONFIGURASI GLOBAL
// ==========================================================================
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000",
  headers: {
    // SOLUSI INDUSTRI: Mematikan cache agresif untuk mencegah kebocoran data
    "Cache-Control": "no-store, no-cache, must-revalidate",
    Pragma: "no-cache",
  },
});

// ==========================================================================
// 2. REQUEST INTERCEPTOR: Menyuntikkan Token JWT
// ==========================================================================
api.interceptors.request.use(
  (config) => {
    // Pengecekan window absolut wajib untuk menghindari error SSR di Next.js
    if (typeof window !== "undefined") {
      const token = Cookies.get("lms_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ==========================================================================
// 3. RESPONSE INTERCEPTOR: Menangani Token Kedaluwarsa Secara Global
// ==========================================================================
api.interceptors.response.use(
  (response) => response, // Lewatkan data jika request berhasil (Status 2xx)
  (error) => {
    // Tangkap penolakan dari NestJS jika token tidak valid atau expired (401)
    if (error.response && error.response.status === 401) {
      if (typeof window !== "undefined") {
        // Hapus token usang untuk memutus sesi secara paksa
        Cookies.remove("lms_token");

        // Redirect aman ke halaman autentikasi
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export default api;
