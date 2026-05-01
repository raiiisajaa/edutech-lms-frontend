"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import api from "@/lib/api";
import { BookOpen, Mail, Lock, Loader2, AlertCircle } from "lucide-react";

interface JwtPayload {
  sub: string;
  email?: string;
  role?: string;
  Role?: string;
  iat?: number;
  exp?: number;
}

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await api.post("/auth/login", { email, password });
      const { access_token } = response.data;

      if (!access_token) {
        throw new Error("Token tidak ditemukan dari server");
      }

      Cookies.set("lms_token", access_token, { expires: 7 });

      const decoded = jwtDecode<JwtPayload>(access_token);
      console.log("🕵️‍♂️ ISI TOKEN (SETELAH DIBONGKAR):", decoded);

      const rawRole = decoded.role ?? decoded.Role ?? "";
      const userRole = rawRole.toUpperCase();

      // KODE MAHAL: Mengizinkan TEACHER dan ADMIN untuk masuk ke Dashboard
      if (userRole === "TEACHER" || userRole === "ADMIN") {
        router.push("/dashboard");
      } else {
        router.push("/learn");
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setErrorMessage(
          error.response?.data?.message ??
            "Email atau password salah. Coba cek lagi!",
        );
      } else {
        setErrorMessage("Gagal terhubung ke server atau token tidak valid.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-white font-sans">
      {/* KOLOM KIRI */}
      <div className="hidden lg:flex w-full lg:w-5/12 bg-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-600 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-full h-1/2 bg-linear-to-t from-blue-600/20 to-transparent"></div>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
              <BookOpen size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">SkolaTech</span>
          </div>

          <div className="flex flex-col gap-6 mt-32">
            <div className="flex items-center gap-3 text-blue-400 font-medium tracking-wide text-sm uppercase">
              <span className="w-8 h-0.5 bg-blue-400 rounded-full" />
              Platform Belajar Modern
            </div>
            <h1 className="text-5xl xl:text-6xl font-bold leading-[1.1] tracking-tight">
              Belajar <br />
              <em className="text-slate-400 font-serif italic">tanpa</em> <br />
              batas.
            </h1>
            <p className="text-lg text-slate-400 max-w-md leading-relaxed mt-2">
              Akses materi dan kuis dari guru terbaik sekolahmu. Mulai
              perjalanan belajarmu hari ini.
            </p>
          </div>
        </div>

        <div className="relative z-10 flex gap-12 mt-auto pt-12">
          {[
            { num: "100%", label: "Digital" },
            { num: "24/7", label: "Akses" },
            { num: "Mudah", label: "Digunakan" },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-3xl font-bold text-white">{s.num}</div>
              <div className="text-sm text-slate-400 mt-1 font-medium">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* KOLOM KANAN */}
      <div className="w-full lg:w-7/12 flex items-center justify-center p-8 sm:p-12 lg:p-24 bg-white relative">
        <div className="w-full max-w-md flex flex-col gap-10">
          <div>
            <div className="flex lg:hidden items-center gap-3 mb-8">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <BookOpen size={16} className="text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-800">
                SkolaTech
              </span>
            </div>

            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              Selamat datang kembali
            </h2>
            <p className="text-slate-500 mt-2 text-lg">
              Masuk untuk melanjutkan belajar
            </p>
          </div>

          {errorMessage && (
            <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-3 text-rose-600">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <p className="text-sm font-semibold">{errorMessage}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="group">
              <label
                htmlFor="email"
                className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 mb-2 block"
              >
                Alamat Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                  <Mail size={18} />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-6 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-700 placeholder:text-slate-300 text-sm"
                  placeholder="siswa@sekolah.com"
                />
              </div>
            </div>

            <div className="group">
              <label
                htmlFor="password"
                className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 mb-2 block"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-6 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-700 placeholder:text-slate-300 text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-blue-600 text-white font-black rounded-2xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                "Masuk Sekarang"
              )}
            </button>
          </form>

          <div className="text-center text-sm text-slate-500 font-medium">
            Belum punya akun?{" "}
            <Link
              href="/register"
              className="text-blue-600 font-bold hover:underline transition-colors"
            >
              Daftar di sini
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
