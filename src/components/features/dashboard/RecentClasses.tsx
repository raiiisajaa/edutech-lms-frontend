"use client";

import { useEffect, useState } from "react";
import { MoreVertical, Edit2, Trash2, Users, BookOpen } from "lucide-react";
import api from "@/lib/api"; // Memanggil interceptor Axios Anda

// 1. Buat Cetakan Tipe (Interface) sesuai dengan data dari Swagger
interface Course {
  id: string;
  title: string;
  isPublished: boolean;
  createdAt: string;
}

export const RecentClasses = () => {
  // 2. State untuk menyimpan data kelas, status loading, dan error
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // 3. Efek untuk menarik data dari Backend saat komponen pertama kali dimuat
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        // Interceptor di api.ts akan otomatis menyuntikkan Token JWT Anda!
        const response = await api.get("/courses");

        // Perhatian: Axios membungkus respon di dalam "data",
        // dan Backend Anda juga punya struktur "data: []". Jadi kita panggil response.data.data
        setCourses(response.data.data);
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (error) {
        setError("Gagal memuat data kelas dari server.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, []);

  // 4. Fungsi bantu untuk mengubah format tanggal mesin menjadi format manusia (07 Apr 2026)
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Tampilan saat Loading
  if (isLoading) {
    return (
      <div className="py-12 flex justify-center items-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary"></div>
        <span className="ml-3 text-slate-500 font-medium animate-pulse">
          Menarik data kelas...
        </span>
      </div>
    );
  }

  // Tampilan saat Error
  if (error) {
    return (
      <div className="py-8 text-center text-red-500 font-medium bg-red-50 rounded-xl">
        {error}
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto pb-4">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-100">
            <th className="pb-4 font-semibold text-sm text-slate-400 uppercase tracking-wider w-2/5">
              Nama Kelas
            </th>
            <th className="pb-4 font-semibold text-sm text-slate-400 uppercase tracking-wider">
              Siswa
            </th>
            <th className="pb-4 font-semibold text-sm text-slate-400 uppercase tracking-wider">
              Status
            </th>
            <th className="pb-4 font-semibold text-sm text-slate-400 uppercase tracking-wider">
              Dibuat
            </th>
            <th className="pb-4 font-semibold text-sm text-slate-400 uppercase tracking-wider text-right">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {/* LOGIKA CONDITIONAL: Jika data kosong vs Jika data ada */}
          {courses.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-12 text-center text-slate-500">
                Belum ada kelas yang dibuat.
              </td>
            </tr>
          ) : (
            courses.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-slate-50/50 transition-colors group"
              >
                <td className="py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-brand-primary shrink-0">
                      <BookOpen size={18} />
                    </div>
                    <span className="font-bold text-slate-800">
                      {item.title}
                    </span>
                  </div>
                </td>

                <td className="py-4">
                  <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                    <Users size={16} />0{" "}
                    {/* Hardcode 0 karena backend belum menyediakan data enrollment siswa */}
                  </div>
                </td>

                <td className="py-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide
                      ${item.isPublished ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}
                    `}
                  >
                    {item.isPublished ? "Aktif" : "Draft"}
                  </span>
                </td>

                <td className="py-4 text-slate-500 font-medium text-sm">
                  {formatDate(item.createdAt)}
                </td>

                <td className="py-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      title="Edit Kelas"
                      aria-label="Edit Kelas"
                      className="p-2 text-slate-400 hover:text-brand-primary hover:bg-indigo-50 rounded-lg transition-colors"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      title="Hapus Kelas"
                      aria-label="Hapus Kelas"
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                    <button
                      title="Opsi Lainnya"
                      aria-label="Opsi Lainnya"
                      className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
