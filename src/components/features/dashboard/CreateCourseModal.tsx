"use client";

import { useState } from "react";
import { X, Loader2, AlertCircle } from "lucide-react";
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

  // KODE MAHAL: Jadikan price string kosong agar input tidak "kaku" saat dihapus
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    isPublished: false,
  });

  if (!isOpen) return null;

  const handleClose = () => {
    // Reset form ke kondisi suci saat ditutup
    setFormData({ title: "", description: "", price: "", isPublished: false });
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
        // KODE MAHAL: Jika harga dikosongkan, otomatis kirim angka 0 (Kelas Gratis)
        price: formData.price === "" ? 0 : Number(formData.price),
        isPublished: formData.isPublished,
      });

      // Jika berhasil tembus Backend, reset form dan tutup modal
      setFormData({
        title: "",
        description: "",
        price: "",
        isPublished: false,
      });
      onSuccess();

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      // Tangkap pesan Error dari Backend (terutama error Role / Akses Ditolak)
      const errMessage =
        error.response?.data?.message ||
        "Terjadi kesalahan saat menyimpan data.";
      setError(errMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200 p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header Modal */}
        <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-xl font-black text-slate-800 tracking-tight">
            Buat Kelas Baru
          </h2>
          <button
            onClick={handleClose}
            title="Tutup Modal"
            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Modal */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Alert Error (Jika ditolak Backend) */}
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-3 text-rose-600">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <p className="text-sm font-semibold">{error}</p>
            </div>
          )}

          <div>
            <label
              htmlFor="title"
              className="block text-sm font-bold text-slate-700 mb-2"
            >
              Judul Kelas
            </label>
            <input
              id="title"
              required
              type="text"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium text-slate-700"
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
              className="block text-sm font-bold text-slate-700 mb-2"
            >
              Deskripsi
            </label>
            <textarea
              id="description"
              required
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium text-slate-700"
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
                className="block text-sm font-bold text-slate-700 mb-2"
              >
                Harga (Rp)
              </label>
              <input
                id="price"
                type="number"
                min="0"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium text-slate-700 placeholder:text-slate-300"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                placeholder="Kosongkan jika Gratis"
              />
            </div>
            <div>
              <label
                htmlFor="isPublished"
                className="block text-sm font-bold text-slate-700 mb-2"
              >
                Status
              </label>
              <select
                id="isPublished"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white transition-all font-medium text-slate-700 cursor-pointer"
                value={formData.isPublished ? "true" : "false"}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    isPublished: e.target.value === "true",
                  })
                }
              >
                <option value="false">Draft (Tersembunyi)</option>
                <option value="true">Aktif (Diterbitkan)</option>
              </select>
            </div>
          </div>

          {/* Tombol Aksi */}
          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 mt-6">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-3 text-sm font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-3 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20 rounded-xl transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed hover:-translate-y-0.5"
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
