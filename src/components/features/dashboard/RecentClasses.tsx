"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  MoreVertical,
  Edit2,
  Trash2,
  Users,
  BookOpen,
  Plus,
} from "lucide-react";
import api from "@/lib/api";

// Impor Modal CRUD
import { CreateCourseModal } from "./CreateCourseModal";
import { DeleteCourseModal } from "./DeleteCourseModal";
import { EditCourseModal } from "./EditCourseModal";

// ==========================================================================
// TIPE DATA
// ==========================================================================
interface Course {
  id: string;
  title: string;
  description?: string;
  price?: number;
  isPublished: boolean;
  createdAt: string;
}

export const RecentClasses = () => {
  // ==========================================================================
  // STATE MANAGEMENT
  // ==========================================================================
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // State Modal CREATE (Tambah Kelas)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // State Modal DELETE (Hapus Kelas)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<{
    id: string;
    title: string;
  } | null>(null);

  // State Modal EDIT (Update Kelas)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [courseToEdit, setCourseToEdit] = useState<Course | null>(null);

  // ==========================================================================
  // FETCHING LOGIC
  // ==========================================================================
  const fetchCourses = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/courses");
      setCourses(response.data.data);
      setError("");
    } catch (error) {
      console.error("Gagal mengambil data kelas:", error);
      setError("Gagal memuat data kelas dari server.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // ==========================================================================
  // ACTION HANDLERS (Pemicu Modal)
  // ==========================================================================
  const handleDeleteClick = (id: string, title: string) => {
    setCourseToDelete({ id, title });
    setIsDeleteModalOpen(true);
  };

  const handleEditClick = (course: Course) => {
    setCourseToEdit(course);
    setIsEditModalOpen(true);
  };

  // ==========================================================================
  // RENDER UI: LOADING & ERROR STATES
  // ==========================================================================
  if (isLoading && courses.length === 0) {
    return (
      <div className="py-12 flex justify-center items-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary"></div>
        <span className="ml-3 text-slate-500 font-medium animate-pulse">
          Menarik data kelas...
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8 text-center text-red-500 font-medium bg-red-50 rounded-xl">
        {error}
      </div>
    );
  }

  // ==========================================================================
  // RENDER UI: MAIN CONTENT
  // ==========================================================================
  return (
    <>
      {/* Header Tabel */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-slate-800">
          Aktivitas Kelas Terbaru
        </h2>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 bg-brand-primary hover:bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-semibold transition-colors shadow-sm shadow-brand-primary/30 hover:-translate-y-0.5 transform duration-200"
        >
          <Plus size={18} />
          Kelas Baru
        </button>
      </div>

      {/* Tabel Data */}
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

                      {/* Navigasi Link Dinamis ke Detail Kelas */}
                      <Link
                        href={`/dashboard/courses/${item.id}`}
                        className="font-bold text-slate-800 hover:text-brand-primary hover:underline transition-colors cursor-pointer"
                      >
                        {item.title}
                      </Link>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                      <Users size={16} />0
                    </div>
                  </td>
                  <td className="py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide ${
                        item.isPublished
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {item.isPublished ? "Aktif" : "Draft"}
                    </span>
                  </td>
                  <td className="py-4 text-slate-500 font-medium text-sm">
                    {formatDate(item.createdAt)}
                  </td>
                  <td className="py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {/* Tombol Edit */}
                      <button
                        onClick={() => handleEditClick(item)}
                        title="Edit Kelas"
                        aria-label="Edit Kelas"
                        className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>

                      {/* Tombol Delete */}
                      <button
                        onClick={() => handleDeleteClick(item.id, item.title)}
                        title="Hapus Kelas"
                        aria-label="Hapus Kelas"
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>

                      {/* Tombol Opsi */}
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

      {/* ========================================================================== */}
      {/* AREA MODALS */}
      {/* ========================================================================== */}
      <CreateCourseModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => {
          setIsCreateModalOpen(false);
          fetchCourses();
        }}
      />

      <EditCourseModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        course={courseToEdit}
        onSuccess={() => {
          setIsEditModalOpen(false);
          fetchCourses();
        }}
      />

      <DeleteCourseModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        courseId={courseToDelete?.id || null}
        courseTitle={courseToDelete?.title || ""}
        onSuccess={() => {
          setIsDeleteModalOpen(false);
          fetchCourses();
        }}
      />
    </>
  );
};
