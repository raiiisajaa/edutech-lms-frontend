"use client";

import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import api from "@/lib/api";

interface CreateCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const CreateCourseModal = ({
  isOpen,
  onClose,
  onSuccess,
}: CreateCourseModalProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: 0,
    isPublished: false, // FIX: boolean, bukan string "PUBLISHED"
  });

  if (!isOpen) return null;

  const handleClose = () => {
    // Reset form saat ditutup
    setFormData({ title: "", description: "", price: 0, isPublished: false });
    setError("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      await api.post("/courses", {
        title: formData.title,
        description: formData.description,
        price: Number(formData.price),
        isPublished: formData.isPublished, // FIX: kirim boolean
      });
      onSuccess();
    } catch (error) {
      const err = error as { response?: { data?: { message?: string } } };
      setError(
        err.response?.data?.message || "Terjadi kesalahan saat menyimpan data.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200 m-4">
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">Buat Kelas Baru</h2>
          <button
            onClick={handleClose}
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
              htmlFor="title"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Judul Kelas
            </label>
            <input
              id="title"
              required
              type="text"
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none transition-all"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="Contoh: React Masterclass"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Deskripsi
            </label>
            <textarea
              id="description"
              required
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none transition-all"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Deskripsi singkat tentang kelas ini..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="price"
                className="block text-sm font-semibold text-slate-700 mb-1.5"
              >
                Harga (Rp)
              </label>
              <input
                id="price"
                required
                type="number"
                min="0"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-primary outline-none transition-all"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: Number(e.target.value) })
                }
                placeholder="0"
              />
            </div>
            <div>
              {/* FIX: Ganti Level dengan Status yang benar */}
              <label
                htmlFor="isPublished"
                className="block text-sm font-semibold text-slate-700 mb-1.5"
              >
                Status
              </label>
              <select
                id="isPublished"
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
              onClick={handleClose}
              className="px-5 py-2.5 text-sm font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2.5 text-sm font-bold text-white bg-brand-primary hover:bg-indigo-600 rounded-xl transition-colors flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading && <Loader2 size={16} className="animate-spin" />}
              {isLoading ? "Menyimpan..." : "Simpan Kelas"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
