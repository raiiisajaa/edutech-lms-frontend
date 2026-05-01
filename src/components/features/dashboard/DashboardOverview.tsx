"use client";

import { useAuth } from "@/hooks/useAuth";
import { RecentClasses } from "./RecentClasses";
import {
  BookOpen,
  Users,
  PlayCircle,
  TrendingUp,
  Clock,
  Award,
} from "lucide-react";
import type { ElementType } from "react";

interface StatCardProps {
  title: string;
  value: string;
  icon: ElementType;
  color: string;
  bgColor: string;
}

export const DashboardOverview = () => {
  const { user } = useAuth();

  // KODE MAHAL: Pastikan sistem menganggap Admin memiliki hak yang sama dengan Teacher di tampilan ini
  const userRole = (user?.role as string)?.toLowerCase() || "";
  const isTeacher = userRole === "teacher" || userRole === "admin";

  const displayName =
    user?.email
      ?.split("@")[0]
      .replace(".", " ")
      .replace(/\b\w/g, (l) => l.toUpperCase()) || "Pengguna";

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* SECTION 1: Welcome Banner */}
      <div className="relative overflow-hidden bg-slate-900 rounded-3xl p-8 sm:p-10 text-white shadow-xl">
        <div className="absolute top-0 right-0 w-full h-full opacity-20 pointer-events-none">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-indigo-500 rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10">
          <p className="text-blue-400 font-semibold tracking-wide text-sm uppercase mb-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
            EduTech Workspace
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">
            Selamat datang, {displayName} 👋
          </h1>
          <p className="text-slate-400 max-w-xl text-lg">
            {isTeacher
              ? "Pantau perkembangan kelas dan statistik siswa Anda hari ini."
              : "Lanjutkan perjalanan belajarmu. Konsistensi adalah kunci kesuksesan."}
          </p>
        </div>
      </div>

      {/* SECTION 2: Stats */}
      {isTeacher ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Total Kelas Aktif"
            value="12"
            icon={BookOpen}
            color="text-blue-600"
            bgColor="bg-blue-50"
          />
          <StatCard
            title="Total Siswa"
            value="148"
            icon={Users}
            color="text-teal-600"
            bgColor="bg-teal-50"
          />
          <StatCard
            title="Rata-rata Nilai"
            value="85.4"
            icon={TrendingUp}
            color="text-amber-600"
            bgColor="bg-amber-50"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Kelas Dipelajari"
            value="4"
            icon={PlayCircle}
            color="text-blue-600"
            bgColor="bg-blue-50"
          />
          <StatCard
            title="Jam Belajar"
            value="24j 15m"
            icon={Clock}
            color="text-teal-600"
            bgColor="bg-teal-50"
          />
          <StatCard
            title="Sertifikat"
            value="2"
            icon={Award}
            color="text-amber-600"
            bgColor="bg-amber-50"
          />
        </div>
      )}

      {/* SECTION 3: Recent Classes */}
      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.03)]">
        <RecentClasses />
      </div>
    </div>
  );
};

function StatCard({ title, value, icon: Icon, color, bgColor }: StatCardProps) {
  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.03)] hover:-translate-y-1 transition-transform duration-300">
      <div className="flex justify-between items-start mb-4">
        <div
          className={`w-12 h-12 ${bgColor} rounded-2xl flex items-center justify-center`}
        >
          <Icon size={24} className={color} />
        </div>
      </div>
      <h3 className="text-slate-500 font-medium text-sm">{title}</h3>
      <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
    </div>
  );
}
