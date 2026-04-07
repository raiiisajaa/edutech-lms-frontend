"use client";

import {
  BookOpen,
  LayoutDashboard,
  Users,
  LogOut,
  PlayCircle,
  Award,
  Compass,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { usePathname } from "next/navigation";

// ============================================================================
// MAIN COMPONENT: Sidebar
// Komponen navigasi kiri yang merender menu berbeda tergantung role pengguna
// ============================================================================
export const Sidebar = () => {
  // 1. Ambil data user dan fungsi logout dari sistem keamanan utama
  const { user, logout } = useAuth();

  // 2. Ambil path URL saat ini (misal: '/dashboard') untuk menentukan menu aktif
  const pathname = usePathname();

  // ==========================================================================
  // CONFIGURATION: Role-Based Menus
  // Jika nanti Anda punya role baru (misal: 'admin'), cukup tambahkan di sini
  // ==========================================================================
  const roleMenus = {
    teacher: [
      { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
      { name: "Kelola Kelas", icon: BookOpen, path: "#kelola" },
      { name: "Siswa & Nilai", icon: Users, path: "#siswa" },
    ],
    student: [
      { name: "Ruang Belajar", icon: LayoutDashboard, path: "/dashboard" },
      { name: "Kelas Saya", icon: PlayCircle, path: "#kelas" },
      { name: "Eksplorasi", icon: Compass, path: "#eksplorasi" },
      { name: "Sertifikat", icon: Award, path: "#sertifikat" },
    ],
  };

  // 3. Evaluasi Role: Pastikan lowercase agar aman. Default fallback ke 'student'
  const isTeacher = (user?.role as string)?.toLowerCase() === "teacher";
  const currentMenu = isTeacher ? roleMenus.teacher : roleMenus.student;

  return (
    <aside className="w-72 bg-white border-r border-slate-100 hidden lg:flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10 relative">
      {/* ------------------------------------------------------------------ */}
      {/* SECTION 1: Brand & Logo Area */}
      {/* ------------------------------------------------------------------ */}
      <div className="p-8 flex items-center gap-3">
        <div className="w-10 h-10 bg-linear-to-br from-brand-primary to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-primary/20">
          <BookOpen size={20} className="text-white" />
        </div>
        <span className="font-bold text-2xl text-slate-800 tracking-tight">
          EduTech.
        </span>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 2: Dynamic Navigation Links */}
      {/* ------------------------------------------------------------------ */}
      <nav className="flex-1 px-4 py-2 space-y-1.5">
        <div className="px-4 text-xs font-semibold text-slate-400 tracking-wider uppercase mb-4 mt-2">
          Menu Utama
        </div>

        {/* Melakukan iterasi/looping pada menu sesuai role yang didapat */}
        {currentMenu.map((menu) => {
          const isActive = pathname === menu.path;
          const Icon = menu.icon;

          return (
            <a
              key={menu.name}
              href={menu.path}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-xl font-medium transition-all duration-200 group
                ${
                  isActive
                    ? "bg-brand-primary/5 text-brand-primary" // Style jika menu sedang aktif
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 hover:translate-x-1" // Style default
                }
              `}
            >
              <Icon
                size={20}
                className={
                  isActive
                    ? "text-brand-primary"
                    : "text-slate-400 group-hover:text-brand-primary transition-colors"
                }
              />
              {menu.name}
            </a>
          );
        })}
      </nav>

      {/* ------------------------------------------------------------------ */}
      {/* SECTION 3: User Profile & Action (Footer) */}
      {/* ------------------------------------------------------------------ */}
      <div className="p-6">
        {/* Info Pengguna Saat Ini */}
        <div className="p-4 bg-slate-50 rounded-2xl mb-4 border border-slate-100">
          <p className="text-xs font-medium text-slate-500 mb-1">
            Masuk sebagai
          </p>
          <p className="text-sm font-bold text-slate-800 truncate">
            {user?.email || "Pengguna"}
          </p>
          <p className="text-xs text-brand-primary font-semibold mt-0.5 uppercase tracking-wide">
            {user?.role || "GUEST"}
          </p>
        </div>

        {/* Tombol Logout */}
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 px-4 py-3.5 text-slate-500 hover:bg-red-50 hover:text-red-600 rounded-xl font-medium transition-all duration-200 group"
        >
          <LogOut
            size={20}
            className="text-slate-400 group-hover:text-red-500 transition-colors"
          />
          Keluar Sistem
        </button>
      </div>
    </aside>
  );
};
