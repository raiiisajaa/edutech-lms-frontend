"use client";

import { useEffect, useState, useCallback, use, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import api from "@/lib/api";

import {
  ArrowLeft,
  Plus,
  LayoutList,
  GripVertical,
  FileQuestion,
  LayoutDashboard,
  Home,
  LifeBuoy,
  Image as ImageIcon,
  UploadCloud,
  Loader2,
} from "lucide-react";

import { CreateChapterModal } from "@/components/features/dashboard/CreateChapterModal";

// ==========================================================================
// TIPE DATA
// ==========================================================================
interface CourseDetail {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  isPublished: boolean;
}

interface Chapter {
  id: string;
  title: string;
  position: number;
}

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = use(params);

  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isCreateChapterOpen, setIsCreateChapterOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ==========================================================================
  // FETCHING LOGIC
  // ==========================================================================
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [courseRes, chaptersRes] = await Promise.all([
        api.get(`/courses/${courseId}`),
        api.get(`/courses/${courseId}/chapters`).catch(() => ({ data: [] })),
      ]);

      setCourse(courseRes.data);

      const sortedChapters = (chaptersRes.data || []).sort(
        (a: Chapter, b: Chapter) => a.position - b.position,
      );
      setChapters(sortedChapters);
    } catch (error) {
      console.error("Gagal memuat detail kelas:", error);
      setCourse(null);
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ==========================================================================
  // LOGIKA UPLOAD GAMBAR
  // ==========================================================================
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const uploadRes = await api.post("/upload/image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const imageUrl = uploadRes.data.url;
      await api.patch(`/courses/${courseId}`, { imageUrl });
      await fetchData();
    } catch (error) {
      console.error("Gagal mengunggah gambar:", error);
      alert(
        "Gagal mengunggah gambar. Pastikan backend berjalan dan rute benar.",
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // ==========================================================================
  // RENDER: LOADING STATE
  // ==========================================================================
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-primary" />
        <span className="ml-3 text-slate-500 font-medium animate-pulse">
          Memuat detail kelas...
        </span>
      </div>
    );
  }

  // ==========================================================================
  // RENDER: NOT FOUND STATE (Premium Version)
  // ==========================================================================
  if (!course) {
    return (
      <div className="max-w-3xl mx-auto pt-8 pb-24 px-4 flex flex-col items-center justify-center min-h-[70vh] animate-in fade-in zoom-in-95 duration-500">
        <div className="bg-white w-full p-10 sm:p-14 rounded-3xl border border-slate-100 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] text-center flex flex-col items-center relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-brand-primary/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="w-28 h-28 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-8 shadow-inner relative z-10">
            <FileQuestion size={56} strokeWidth={1.5} />
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800 mb-4 tracking-tight relative z-10">
            Kelas Tidak Ditemukan
          </h2>
          <p className="text-slate-500 max-w-lg mx-auto text-lg leading-relaxed mb-6 relative z-10">
            Data kelas tidak dapat ditemukan. Mungkin tautan salah, kelas telah
            dihapus, atau Anda tidak memiliki izin akses.
          </p>

          <div className="bg-slate-50 text-slate-400 font-mono text-xs px-4 py-2.5 rounded-xl mb-10 border border-slate-100 relative z-10 flex items-center gap-2">
            <span className="font-semibold text-slate-500">ID:</span>
            <span className="truncate max-w-50 sm:max-w-xs">{courseId}</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full relative z-10">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-6 py-3.5 bg-brand-primary hover:bg-indigo-600 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/25 hover:-translate-y-0.5"
            >
              <LayoutDashboard size={18} />
              Kembali ke Dashboard
            </Link>
            <Link
              href="/"
              className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-600 font-bold rounded-xl transition-all flex items-center justify-center gap-2 border-2 border-slate-100 hover:border-slate-200"
            >
              <Home size={18} />
              Beranda
            </Link>
            <button className="w-full sm:w-auto px-6 py-3.5 bg-transparent hover:bg-slate-50 text-slate-400 hover:text-slate-600 font-bold rounded-xl transition-all flex items-center justify-center gap-2">
              <LifeBuoy size={18} />
              Bantuan
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER: MAIN CONTENT
  // ==========================================================================
  return (
    <div className="max-w-5xl mx-auto pb-12">
      {/* Breadcrumb */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-primary mb-6 transition-colors"
      >
        <ArrowLeft size={16} />
        Kembali ke Dashboard
      </Link>

      {/* Info Kelas + Upload Thumbnail */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.03)] mb-8 flex flex-col md:flex-row items-start gap-6 sm:gap-8">
        {/* Area Thumbnail */}
        <div
          className="relative group shrink-0 w-full md:w-64 aspect-video md:aspect-square bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 overflow-hidden flex flex-col items-center justify-center text-slate-400 transition-all hover:border-brand-primary hover:bg-indigo-50/50 cursor-pointer"
          onClick={() => !isUploading && fileInputRef.current?.click()}
        >
          {isUploading ? (
            <div className="flex flex-col items-center text-brand-primary">
              <Loader2 className="animate-spin mb-2" size={32} />
              <span className="text-sm font-bold">Mengunggah...</span>
            </div>
          ) : course.imageUrl ? (
            <>
              <Image
                src={course.imageUrl}
                alt={course.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 256px"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white z-10">
                <UploadCloud size={32} className="mb-2" />
                <span className="font-semibold text-sm">Ubah Gambar</span>
              </div>
            </>
          ) : (
            <>
              <ImageIcon
                size={40}
                className="mb-3 group-hover:text-brand-primary transition-colors"
              />
              <span className="text-sm font-semibold group-hover:text-brand-primary transition-colors">
                Upload Thumbnail
              </span>
              <span className="text-xs text-slate-400 mt-1">
                16:9 direkomendasikan
              </span>
            </>
          )}

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />
        </div>

        {/* Deskripsi Kelas */}
        <div className="flex-1 min-w-0 w-full">
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-800">
              {course.title}
            </h1>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide shrink-0 ${
                course.isPublished
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {course.isPublished ? "Aktif" : "Draft"}
            </span>
          </div>
          <p className="text-slate-500 leading-relaxed">
            {course.description || "Belum ada deskripsi untuk kelas ini."}
          </p>
        </div>
      </div>

      {/* Kurikulum / Daftar Bab */}
      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.03)]">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-primary/10 rounded-lg text-brand-primary">
              <LayoutList size={24} />
            </div>
            <h2 className="text-xl font-bold text-slate-800">
              Kurikulum Kelas
            </h2>
          </div>
          <button
            onClick={() => setIsCreateChapterOpen(true)}
            className="flex items-center gap-2 bg-slate-100 hover:bg-brand-primary hover:text-white text-slate-700 px-4 py-2.5 rounded-xl font-semibold transition-colors"
          >
            <Plus size={18} />
            Tambah Bab Baru
          </button>
        </div>

        {chapters.length === 0 ? (
          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center">
            <p className="text-slate-400 font-medium mb-4">
              Belum ada bab atau materi di kelas ini.
            </p>
            <button
              onClick={() => setIsCreateChapterOpen(true)}
              className="text-brand-primary font-bold hover:underline"
            >
              Mulai buat kurikulum sekarang
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {chapters.map((chapter, index) => (
              /* FIX: Mengubah div menjadi Link agar bisa diklik ke detail Bab */
              <Link
                key={chapter.id}
                href={`/dashboard/courses/${courseId}/chapters/${chapter.id}`}
                className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl hover:shadow-md hover:border-brand-primary/30 transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="text-slate-300 group-hover:text-slate-500 cursor-grab">
                    <GripVertical size={20} />
                  </div>
                  <span className="font-bold text-slate-700 group-hover:text-brand-primary transition-colors">
                    Bab {index + 1}: {chapter.title}
                  </span>
                </div>
                <div className="text-sm font-bold text-brand-primary bg-indigo-50 px-4 py-1.5 rounded-lg group-hover:bg-brand-primary group-hover:text-white transition-colors">
                  Edit Materi
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Modal Buat Bab */}
      <CreateChapterModal
        isOpen={isCreateChapterOpen}
        onClose={() => setIsCreateChapterOpen(false)}
        courseId={courseId}
        onSuccess={() => {
          setIsCreateChapterOpen(false);
          fetchData();
        }}
      />
    </div>
  );
}
