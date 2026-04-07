import { LoginForm } from "@/components/features/auth/LoginForm";
import { BookOpen } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-white">
      {/* KIRI: Branding Editorial (Sembunyi di HP, Tampil di Laptop) */}
      <div className="hidden lg:flex w-full lg:w-5/12 bg-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        {/* Dekorasi Latar Belakang */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-brand-primary rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-full h-1/2 bg-linear-to-t from-brand-primary/20 to-transparent"></div>
        </div>

        <div className="relative z-10">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-primary rounded-xl flex items-center justify-center shadow-lg shadow-brand-primary/20">
              <BookOpen size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              EduTech LMS
            </span>
          </div>

          {/* Headline */}
          <div className="flex flex-col gap-6 mt-32">
            <div className="flex items-center gap-3 text-brand-secondary font-medium tracking-wide text-sm uppercase">
              <span className="w-8 h-0.5 bg-brand-secondary rounded-full" />
              Platform Belajar
            </div>
            <h1 className="text-5xl xl:text-6xl font-bold leading-[1.1] tracking-tight">
              Belajar <br />
              <em className="text-slate-400 font-serif italic">tanpa</em> <br />
              batas.
            </h1>
            <p className="text-lg text-slate-400 max-w-md leading-relaxed mt-2">
              Akses ratusan kelas dari instruktur terbaik Indonesia. Mulai
              perjalanan belajarmu hari ini.
            </p>
          </div>
        </div>

        {/* Statistik */}
        <div className="relative z-10 flex gap-12 mt-auto pt-12">
          {[
            { num: "500+", label: "Kelas Aktif" },
            { num: "12k", label: "Pelajar" },
            { num: "98%", label: "Kepuasan" },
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

      {/* KANAN: Form Login */}
      <div className="w-full lg:w-7/12 flex items-center justify-center p-8 sm:p-12 lg:p-24 bg-white relative">
        <div className="w-full max-w-md flex flex-col gap-10">
          {/* Header Form */}
          <div>
            {/* Munculkan logo di HP karena kolom kiri disembunyikan */}
            <div className="flex lg:hidden items-center gap-3 mb-8">
              <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center">
                <BookOpen size={16} className="text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-800">
                EduTech LMS
              </span>
            </div>

            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              Selamat datang kembali
            </h2>
            <p className="text-slate-500 mt-2 text-lg">
              Masuk untuk melanjutkan belajar
            </p>
          </div>

          {/* Form Component */}
          <LoginForm />

          {/* Footer Form */}
          <div className="text-center text-sm text-slate-500 font-medium">
            Belum punya akun?{" "}
            <a
              href="/register"
              className="text-brand-primary hover:text-brand-primary/80 hover:underline transition-colors"
            >
              Daftar gratis
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
