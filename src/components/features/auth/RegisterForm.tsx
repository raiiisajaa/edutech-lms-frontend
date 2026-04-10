"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react";
import axios from "axios";
import api from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export const RegisterForm = () => {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"STUDENT" | "TEACHER">("STUDENT"); // Default sebagai murid

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Menembak rute yang BENAR di Backend NestJS
      await api.post("/users/register", { name, email, password, role });

      // Jika sukses, ubah tampilan menjadi hijau
      setSuccess(true);

      // Lempar ke halaman login setelah 2 detik
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        // KODE MAHAL: Menangkap pesan spesifik dari Satpam NestJS (ValidationPipe)
        const serverMessage = err.response?.data?.message;

        // NestJS kadang mengirim array pesan error jika kesalahannya banyak
        if (Array.isArray(serverMessage)) {
          setError(serverMessage[0]); // Ambil pesan error pertama
        } else {
          setError(
            serverMessage || "Gagal mendaftar. Email mungkin sudah digunakan.",
          );
        }
      } else {
        setError("Gagal terhubung ke server.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center gap-4 animate-in zoom-in duration-300">
        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
          <CheckCircle2 size={32} />
        </div>
        <h3 className="text-2xl font-bold text-slate-800">
          Pendaftaran Berhasil!
        </h3>
        <p className="text-slate-500">Mengarahkan Anda ke halaman masuk...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 w-full">
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl animate-in fade-in zoom-in duration-300">
          <AlertCircle size={18} className="shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      <div className="flex gap-4 mb-2">
        <label className="flex-1 cursor-pointer">
          <input
            type="radio"
            name="role"
            value="STUDENT"
            checked={role === "STUDENT"}
            onChange={() => setRole("STUDENT")}
            className="peer sr-only"
          />
          <div className="p-3 text-center border-2 rounded-xl peer-checked:border-brand-primary peer-checked:bg-brand-primary/5 text-slate-500 peer-checked:text-brand-primary font-medium transition-all">
            Saya Murid
          </div>
        </label>
        <label className="flex-1 cursor-pointer">
          <input
            type="radio"
            name="role"
            value="TEACHER"
            checked={role === "TEACHER"}
            onChange={() => setRole("TEACHER")}
            className="peer sr-only"
          />
          <div className="p-3 text-center border-2 rounded-xl peer-checked:border-brand-primary peer-checked:bg-brand-primary/5 text-slate-500 peer-checked:text-brand-primary font-medium transition-all">
            Saya Guru
          </div>
        </label>
      </div>

      <Input
        id="name"
        type="text"
        label="Nama Lengkap"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Contoh: Budi Santoso"
      />
      <Input
        id="email"
        type="email"
        label="Email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="nama@email.com"
      />
      <Input
        id="password"
        type="password"
        label="Password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Minimal 6 karakter"
      />

      <Button type="submit" isLoading={isLoading} className="mt-2">
        {isLoading ? (
          <span>Memproses...</span>
        ) : (
          <>
            <span>Daftar Sekarang</span>
            <ArrowRight size={18} />
          </>
        )}
      </Button>
    </form>
  );
};
