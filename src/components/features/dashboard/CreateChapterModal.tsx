"use client";

import { useState } from "react";
import api from "@/lib/api";
import { X, Loader2 } from "lucide-react";

interface CreateChapterModalProps {
  isOpen: boolean; // Properti ini ditambahkan kembali
  courseId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function CreateChapterModal({
  isOpen,
  courseId,
  onClose,
  onSuccess,
}: CreateChapterModalProps) {
  const [title, setTitle] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Logika krusial: Jika isOpen false, komponen tidak akan di-render di layar
  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      alert("Judul bab wajib diisi!");
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        title,
        courseId,
      };

      await api.post("/chapters", payload);

      setTitle("");
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Gagal membuat bab:", error);
      alert("Terjadi kesalahan pada server saat membuat bab baru.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">Tambah Bab Baru</h2>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">
              Judul Bab <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Bab 1 - Pengenalan Dasar"
              className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 focus:border-blue-600 focus:bg-white rounded-xl outline-none transition-all font-medium text-slate-700"
              required
            />
            <p className="text-xs text-slate-500 mt-2">
              Anda dapat menambahkan video dan deskripsi materi di halaman
              editor setelah ini.
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-3 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {isLoading && <Loader2 size={18} className="animate-spin" />}
              Simpan & Lanjut
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
