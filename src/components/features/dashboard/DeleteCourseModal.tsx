"use client";

import { useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import api from "@/lib/api";

interface DeleteCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  courseId: string | null;
  courseTitle: string;
}

export const DeleteCourseModal = ({
  isOpen,
  onClose,
  onSuccess,
  courseId,
  courseTitle,
}: DeleteCourseModalProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen || !courseId) return null;

  const handleDelete = async () => {
    setIsLoading(true);
    setError("");

    try {
      // Mengirimkan perintah DELETE ke Backend sesuai format Swagger Anda
      await api.delete(`/courses/${courseId}`);
      onSuccess(); // Jika berhasil, beritahu tabel untuk refresh data
    } catch (error) {
      console.error("Gagal menghapus kelas:", error);
      const err = error as { response?: { data?: { message?: string } } };
      setError(
        err.response?.data?.message || "Terjadi kesalahan saat menghapus data.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200 m-4 p-6 text-center">
        {/* Ikon Peringatan */}
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
          <AlertTriangle size={32} />
        </div>

        {/* Teks Peringatan */}
        <h2 className="text-xl font-bold text-slate-800 mb-2">Hapus Kelas?</h2>
        <p className="text-slate-500 mb-6 leading-relaxed">
          Apakah Anda yakin ingin menghapus kelas <br />
          <span className="font-bold text-slate-800">
            &quot;{courseTitle}&quot;
          </span>
          ?
          <br />
          Tindakan ini tidak dapat dibatalkan.
        </p>

        {/* Pesan Error jika gagal */}
        {error && (
          <div className="p-3 mb-6 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl font-medium">
            {error}
          </div>
        )}

        {/* Tombol Aksi */}
        <div className="flex gap-3 w-full">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 px-5 py-3 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={handleDelete}
            disabled={isLoading}
            className="flex-1 px-5 py-3 text-sm font-bold text-white bg-red-500 hover:bg-red-600 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-sm shadow-red-500/30"
          >
            {isLoading && <Loader2 size={16} className="animate-spin" />}
            {isLoading ? "Menghapus..." : "Ya, Hapus Kelas"}
          </button>
        </div>
      </div>
    </div>
  );
};
