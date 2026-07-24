"use client";

import { useEffect, useState, useCallback, use, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import api from "@/lib/api";
import imageCompression from "browser-image-compression";

import {
  ArrowLeft,
  Plus,
  GripVertical,
  FileQuestion,
  LayoutDashboard,
  Home,
  Image as ImageIcon,
  UploadCloud,
  Loader2,
  BookOpen,
  Pencil,
  Eye,
} from "lucide-react";

import { CreateChapterModal } from "@/components/features/dashboard/CreateChapterModal";
import { EditCourseModal } from "@/components/features/dashboard/EditCourseModal";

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
  isPublished?: boolean;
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
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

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

      setCourse(courseRes.data.data || courseRes.data);

      const chaptersData = chaptersRes.data?.data || chaptersRes.data || [];
      const sortedChapters = chaptersData.sort(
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
  // LOGIKA UPLOAD GAMBAR (DENGAN KOMPRESI SISI KLIEN)
  // ==========================================================================
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    try {
      // 1. Konfigurasi kompresi gambar
      const options = {
        maxSizeMB: 1.5,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
      };

      // 2. Proses kompresi
      const compressedBlob = await imageCompression(file, options);

      // 3. Konversi Blob menjadi File agar kompatibel dengan backend NestJS
      const compressedFile = new File([compressedBlob], file.name, {
        type: compressedBlob.type,
        lastModified: Date.now(),
      });

      // 4. Siapkan data untuk dikirim
      const formData = new FormData();
      formData.append("file", compressedFile);

      // 5. Eksekusi request API (tanpa header manual)
      const uploadRes = await api.post("/upload/image", formData);
      const imageUrl = uploadRes.data.url;

      await api.patch(`/courses/${courseId}`, { imageUrl });
      await fetchData();
    } catch (error) {
      console.error("Gagal mengunggah gambar:", error);
      alert(
        "Gagal mengunggah gambar. Pastikan format didukung dan server berjalan.",
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // ==========================================================================
  // LOGIKA TOGGLE PUBLISH / UNPUBLISH
  // ==========================================================================
  const handleTogglePublish = async () => {
    if (!course || isPublishing) return;

    const nextStatus = !course.isPublished;
    setIsPublishing(true);

    // Optimistic update
    setCourse((prev) => (prev ? { ...prev, isPublished: nextStatus } : prev));

    try {
      await api.patch(`/courses/${courseId}`, { isPublished: nextStatus });
    } catch (error) {
      console.error("Gagal mengubah status publikasi:", error);
      setCourse((prev) =>
        prev ? { ...prev, isPublished: !nextStatus } : prev,
      );
      alert("Gagal mengubah status kelas. Silakan coba lagi.");
    } finally {
      setIsPublishing(false);
    }
  };

  // ==========================================================================
  // RENDER: LOADING STATE
  // ==========================================================================
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-blue-600 mb-4" size={40} />
        <span className="text-slate-500 font-medium tracking-wide">
          Memuat ruang kerja kelas...
        </span>
      </div>
    );
  }

  // ==========================================================================
  // RENDER: NOT FOUND STATE
  // ==========================================================================
  if (!course) {
    return (
      <div className="max-w-3xl mx-auto pt-8 pb-24 px-4 flex flex-col items-center justify-center min-h-[70vh] animate-in fade-in zoom-in-95 duration-500">
        <div className="bg-white w-full p-10 sm:p-14 rounded-3xl border border-slate-100 shadow-sm text-center flex flex-col items-center relative overflow-hidden">
          <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-6 border border-slate-100">
            <FileQuestion size={48} strokeWidth={1.5} />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800 mb-4 tracking-tight">
            Kelas Tidak Ditemukan
          </h2>
          <p className="text-slate-500 max-w-md mx-auto leading-relaxed mb-6">
            Data kelas tidak dapat ditemukan. Mungkin tautan salah, kelas telah
            dihapus, atau Anda tidak memiliki izin akses.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full mt-4">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <LayoutDashboard size={18} /> Kembali ke Dashboard
            </Link>
            <Link
              href="/"
              className="w-full sm:w-auto px-6 py-3 bg-white hover:bg-slate-50 text-slate-600 font-bold rounded-xl transition-all flex items-center justify-center gap-2 border border-slate-200"
            >
              <Home size={18} /> Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER: MAIN CONTENT (Asymmetric Grid)
  // ==========================================================================
  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-24">
      {/* HEADER NAVIGASI */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft size={18} />
            Kembali ke Dashboard
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href={`/learn/${course.id}`}
              target="_blank"
              className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Eye size={16} /> Pratinjau Siswa
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* ========================================= */}
        {/* KOLOM KIRI: Identitas & Pengaturan Kelas (4 Kolom) */}
        {/* ========================================= */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            {/* AREA UPLOAD GAMBAR */}
            <div
              className="w-full aspect-video bg-slate-50 relative group cursor-pointer border-b border-slate-200 overflow-hidden flex flex-col items-center justify-center"
              onClick={() => !isUploading && fileInputRef.current?.click()}
            >
              {isUploading ? (
                <div className="flex flex-col items-center text-blue-600 z-20">
                  <Loader2 className="animate-spin mb-2" size={32} />
                  <span className="text-sm font-bold">Mengunggah...</span>
                </div>
              ) : course.imageUrl ? (
                <>
                  <Image
                    src={
                      course.imageUrl.startsWith("http")
                        ? course.imageUrl
                        : `http://localhost:5000${course.imageUrl}`
                    }
                    alt={course.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 400px"
                  />
                  <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white backdrop-blur-sm z-10">
                    <UploadCloud size={28} className="mb-2" />
                    <span className="text-sm font-bold">Ubah Gambar</span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-400 group-hover:text-blue-600 transition-colors z-10">
                  <ImageIcon size={32} className="mb-2" />
                  <span className="text-sm font-bold">Upload Thumbnail</span>
                  <span className="text-xs text-slate-400 mt-1">
                    16:9 (Rekomendasi)
                  </span>
                </div>
              )}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />
            </div>

            {/* INFO TEKS KELAS */}
            <div className="p-6">
              <div className="flex items-start justify-between mb-3">
                <h1 className="text-xl font-bold text-slate-900 leading-tight">
                  {course.title}
                </h1>
                <span
                  className={`px-2.5 py-1 text-xs font-bold rounded-md border shrink-0 ${
                    course.isPublished
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-amber-50 text-amber-700 border-amber-200"
                  }`}
                >
                  {course.isPublished ? "Aktif" : "Draft"}
                </span>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed mb-6">
                {course.description || "Belum ada deskripsi untuk kelas ini."}
              </p>

              <button
                onClick={() => setIsEditModalOpen(true)}
                className="w-full py-2.5 text-sm font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <Pencil size={16} /> Edit Info Kelas
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-2">
              Status Visibilitas
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Kelas berstatus Draft tidak akan terlihat oleh siswa di katalog.
            </p>
            <button
              onClick={handleTogglePublish}
              disabled={isPublishing}
              className={`w-full py-2.5 text-sm font-bold rounded-xl transition-all shadow-sm ${
                course.isPublished
                  ? "bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              } ${isPublishing ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              {isPublishing
                ? "Memproses..."
                : course.isPublished
                  ? "Tarik Kelas (Unpublish)"
                  : "Terbitkan Kelas (Publish)"}
            </button>
          </div>
        </div>

        {/* ========================================= */}
        {/* KOLOM KANAN: Manajemen Kurikulum (8 Kolom) */}
        {/* ========================================= */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <BookOpen size={20} className="text-blue-600" />
                  Kurikulum Kelas
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Kelola materi, video, dan urutan pembelajaran di sini.
                </p>
              </div>
              <button
                onClick={() => setIsCreateChapterOpen(true)}
                className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm active:scale-95 shrink-0"
              >
                <Plus size={18} /> Tambah Bab Baru
              </button>
            </div>

            <div className="space-y-3">
              {chapters.length > 0 ? (
                chapters.map((chapter, index) => (
                  <div
                    key={chapter.id}
                    className="flex items-center gap-3 p-3 sm:p-4 bg-white border border-slate-200 rounded-xl hover:border-blue-300 transition-colors group"
                  >
                    <div className="cursor-grab text-slate-300 hover:text-slate-500 px-1">
                      <GripVertical size={20} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-slate-800 text-sm sm:text-base truncate group-hover:text-blue-700 transition-colors">
                        Bab {index + 1}: {chapter.title}
                      </h4>
                    </div>

                    <div className="hidden sm:block">
                      <span
                        className={`px-2 py-1 text-[10px] uppercase tracking-wider font-bold rounded bg-slate-100 ${
                          chapter.isPublished
                            ? "text-emerald-600"
                            : "text-amber-600"
                        }`}
                      >
                        {chapter.isPublished ? "Publik" : "Draft"}
                      </span>
                    </div>

                    <Link
                      href={`/dashboard/courses/${courseId}/chapters/${chapter.id}`}
                      className="px-4 py-2 text-xs sm:text-sm font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
                    >
                      Edit Materi
                    </Link>
                  </div>
                ))
              ) : (
                <div className="py-12 border-2 border-dashed border-slate-200 rounded-2xl text-center flex flex-col items-center justify-center bg-slate-50/50">
                  <div className="w-12 h-12 bg-white rounded-full border border-slate-200 flex items-center justify-center mb-4">
                    <BookOpen size={20} className="text-slate-400" />
                  </div>
                  <p className="text-slate-600 font-medium mb-1">
                    Belum ada bab yang dibuat di kelas ini.
                  </p>
                  <button
                    onClick={() => setIsCreateChapterOpen(true)}
                    className="text-sm text-blue-600 font-bold hover:underline"
                  >
                    Mulai buat kurikulum sekarang
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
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

      {/* Modal Edit Info Kelas */}
      <EditCourseModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        course={course}
        onSuccess={() => {
          setIsEditModalOpen(false);
          fetchData();
        }}
      />
    </div>
  );
}
