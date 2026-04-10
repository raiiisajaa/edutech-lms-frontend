"use client";

import { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import api from "@/lib/api";

interface CourseData {
  id: string;
  title: string;
  description?: string;
  price?: number;
  isPublished: boolean;
}

interface EditCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  course: CourseData | null;
}

export const EditCourseModal = ({
  isOpen,
  onClose,
  onSuccess,
  course,
}: EditCourseModalProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: 0,
    isPublished: false, // FIX: boolean
  });

  useEffect(() => {
    if (course && isOpen) {
      setFormData({
        title: course.title || "",
        description: course.description || "",
        price: course.price || 0,
        isPublished: course.isPublished, // FIX: langsung pakai boolean dari BE
      });
      setError("");
    }
  }, [course, isOpen]);

  if (!isOpen || !course) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      await api.patch(`/courses/${course.id}`, {
        title: formData.title,
        description: formData.description,
        price: Number(formData.price),
        isPublished: formData.isPublished, // FIX: kirim boolean, bukan string
      });
      onSuccess();
    } catch (error) {
      const err = error as { response?: { data?: { message?: string } } };
      setError(
        err.response?.data?.message ||
          "Terjadi kesalahan saat memperbarui data.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200 m-4">
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">Edit Kelas</h2>
          <button
            onClick={onClose}
            title="Tutup Modal"
            aria-label="Tutup Modal"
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
              htmlFor="edit-title"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Judul Kelas
            </label>
            <input
              id="edit-title"
              required
              type="text"
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none transition-all"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
            />
          </div>

          <div>
            <label
              htmlFor="edit-description"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Deskripsi
            </label>
            <textarea
              id="edit-description"
              required
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none transition-all"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="edit-price"
                className="block text-sm font-semibold text-slate-700 mb-1.5"
              >
                Harga (Rp)
              </label>
              <input
                id="edit-price"
                required
                type="number"
                min="0"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none transition-all"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label
                htmlFor="edit-isPublished"
                className="block text-sm font-semibold text-slate-700 mb-1.5"
              >
                Status
              </label>
              <select
                id="edit-isPublished"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none bg-white transition-all"
                value={formData.isPublished ? "true" : "false"}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    isPublished: e.target.value === "true",
                  })
                }
              >
                <option value="false">Draft (Tersembunyi)</option>
                <option value="true">Aktif (Published)</option>
              </select>
            </div>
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
              disabled={isLoading}
              className="px-5 py-2.5 text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 rounded-xl transition-colors flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-sm shadow-amber-500/30"
            >
              {isLoading && <Loader2 size={16} className="animate-spin" />}
              {isLoading ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
