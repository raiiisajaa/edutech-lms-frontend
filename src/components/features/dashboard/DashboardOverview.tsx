import { BookOpen, Users, LayoutDashboard } from "lucide-react";

export const DashboardOverview = () => {
  return (
    <>
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 tracking-tight">
          Halo, Pak Guru 👋
        </h1>
        <p className="text-slate-500 mt-1">
          Ini adalah ringkasan aktivitas kelas Anda hari ini.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)]">
          <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-4">
            <BookOpen size={24} className="text-brand-primary" />
          </div>
          <h3 className="text-slate-500 font-medium text-sm">
            Total Kelas Aktif
          </h3>
          <p className="text-3xl font-bold text-slate-800 mt-1">12</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)]">
          <div className="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center mb-4">
            <Users size={24} className="text-teal-500" />
          </div>
          <h3 className="text-slate-500 font-medium text-sm">Total Siswa</h3>
          <p className="text-3xl font-bold text-slate-800 mt-1">148</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] min-h-75 flex items-center justify-center flex-col text-center">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
          <LayoutDashboard size={28} className="text-slate-300" />
        </div>
        <h2 className="text-lg font-semibold text-slate-700">
          Area Kerja Utama
        </h2>
        <p className="text-slate-500 mt-2 max-w-md">
          Struktur modular Anda sudah selesai! Aplikasi ini siap dikembangkan
          untuk skala besar.
        </p>
      </div>
    </>
  );
};
