"use client";

import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import api from "@/lib/api";

interface CreateChapterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  courseId: string; // SANGAT PENTING: Pengikat relasi agar Bab tidak nyasar!
}

export const CreateChapterModal = ({
  isOpen,
  onClose,
  onSuccess,
  courseId,
}: CreateChapterModalProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Tembakkan ke backend: Buat Bab baru di dalam Kelas ini
      await api.post("/chapters", {
        title: title,
        courseId: courseId,
      });

      setTitle("");
      onSuccess();
    } catch (error) {
      console.error("Gagal membuat bab:", error);
      const err = error as { response?: { data?: { message?: string } } };
      setError(
        err.response?.data?.message || "Terjadi kesalahan saat menyimpan bab.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200 m-4">
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">Tambah Bab Baru</h2>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl font-medium">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="chapter-title"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Judul Bab
            </label>
            <input
              id="chapter-title"
              required
              type="text"
              autoFocus
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none transition-all"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Pengenalan Dasar"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-50 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading || !title.trim()}
              className="px-5 py-2.5 text-sm font-bold text-white bg-brand-primary hover:bg-indigo-600 rounded-xl transition-colors flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-sm shadow-brand-primary/30"
            >
              {isLoading && <Loader2 size={16} className="animate-spin" />}
              {isLoading ? "Menyimpan..." : "Simpan Bab"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
