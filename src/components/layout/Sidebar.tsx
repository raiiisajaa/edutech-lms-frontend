import {
  BookOpen,
  LayoutDashboard,
  Users,
  Settings,
  LogOut,
} from "lucide-react";

interface SidebarProps {
  onLogout: () => void;
}

export const Sidebar = ({ onLogout }: SidebarProps) => {
  return (
    <aside className="w-64 bg-white border-r border-slate-100 hidden md:flex flex-col">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center">
          <BookOpen size={18} className="text-white" />
        </div>
        <span className="font-bold text-xl text-slate-800 tracking-tight">
          EduTech.
        </span>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        <a
          href="/dashboard"
          className="flex items-center gap-3 px-4 py-3 bg-indigo-50 text-brand-primary rounded-xl font-medium transition-all"
        >
          <LayoutDashboard size={20} /> Dashboard
        </a>
        <a
          href="#"
          className="flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-slate-50 hover:text-slate-700 rounded-xl font-medium transition-all"
        >
          <BookOpen size={20} /> Kelola Kelas
        </a>
        <a
          href="#"
          className="flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-slate-50 hover:text-slate-700 rounded-xl font-medium transition-all"
        >
          <Users size={20} /> Siswa
        </a>
        <a
          href="#"
          className="flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-slate-50 hover:text-slate-700 rounded-xl font-medium transition-all"
        >
          <Settings size={20} /> Pengaturan
        </a>
      </nav>

      <div className="p-4 border-t border-slate-100">
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl font-medium transition-all"
        >
          <LogOut size={20} /> Keluar
        </button>
      </div>
    </aside>
  );
};
