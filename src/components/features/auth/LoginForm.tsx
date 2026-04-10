"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, AlertCircle } from "lucide-react";
import axios from "axios";
import api from "@/lib/api";
import Cookies from "js-cookie";
import { TOKEN_KEY, ROUTES } from "@/constants";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export const LoginForm = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // Rem Cakram aktif secara diam-diam
    setIsLoading(true);
    setError("");

    try {
      // Menembak Backend di localhost:5000
      const { data } = await api.post("/auth/login", { email, password });

      const token = data?.access_token || data?.data?.access_token;
      if (!token) throw new Error("Token tidak ditemukan.");

      // Menyimpan KTP ke dalam Dompet Cookies
      Cookies.set(TOKEN_KEY, token, { expires: 1, path: "/" });

      // Mulus berpindah ke Dashboard
      router.push(ROUTES.DASHBOARD);
      router.refresh();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message ?? "Email atau password salah.");
      } else {
        setError("Gagal terhubung ke server. Coba lagi.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 w-full">
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl animate-in fade-in zoom-in duration-300">
          <AlertCircle size={18} className="shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      <Input
        id="email"
        type="email"
        label="Email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="nama@email.com"
      />

      <Input
        id="password"
        type="password"
        label="Password"
        required
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Minimal 6 karakter"
        rightElement={
          <span className="text-sm text-brand-primary hover:text-brand-primary/80 hover:underline cursor-pointer font-medium transition-colors">
            Lupa password?
          </span>
        }
      />

      <Button type="submit" isLoading={isLoading} className="mt-2">
        {isLoading ? (
          <span>Memproses...</span>
        ) : (
          <>
            <span>Masuk</span>
            <ArrowRight size={18} />
          </>
        )}
      </Button>
    </form>
  );
};
