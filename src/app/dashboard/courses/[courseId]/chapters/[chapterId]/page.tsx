"use client";

import { use, useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import api from "@/lib/api";
import {
  ArrowLeft,
  Video,
  Eye,
  FileText,
  Loader2,
  CheckCircle2,
  AlertCircle,
  UploadCloud,
} from "lucide-react";

interface ChapterDetail {
  id: string;
  title: string;
  description: string | null;
  videoUrl: string | null;
  isPublished: boolean;
  isFree: boolean;
}

export default function ChapterDetailPage({
  params,
}: {
  params: Promise<{ courseId: string; chapterId: string }>;
}) {
  const { courseId, chapterId } = use(params);

  // States
  const [chapter, setChapter] = useState<ChapterDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  // Form States
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const videoInputRef = useRef<HTMLInputElement>(null);

  const fetchChapter = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.get(`/chapters/${chapterId}`);
      setChapter(response.data);
      setTitle(response.data.title);
      setDescription(response.data.description || "");
    } catch (error) {
      console.error("Gagal memuat detail bab:", error);
    } finally {
      setIsLoading(false);
    }
  }, [chapterId]);

  useEffect(() => {
    fetchChapter();
  }, [fetchChapter]);

  // ==========================================
  // TARGET 1: UPLOAD VIDEO LOGIC
  // ==========================================
  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setIsUpdating(true);
    try {
      const res = await api.post("/upload/video", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const videoUrl = res.data.url;
      await api.patch(`/chapters/${chapterId}`, { videoUrl });
      await fetchChapter();
    } catch (error) {
      console.error("Error upload video:", error);
      alert("Gagal mengunggah video. Periksa koneksi/ukuran file.");
    } finally {
      setIsUpdating(false);
    }
  };

  // ==========================================
  // TARGET 2 & 3: UPDATE GENERAL DATA
  // ==========================================
  const onUpdate = async (values: Partial<ChapterDetail>) => {
    setIsUpdating(true);
    try {
      await api.patch(`/chapters/${chapterId}`, values);
      await fetchChapter();
    } catch (error) {
      console.error("Error update data:", error);
      alert("Gagal memperbarui data.");
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading)
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="animate-spin text-brand-primary h-12 w-12" />
      </div>
    );
  if (!chapter)
    return <div className="text-center pt-20">Bab tidak ditemukan.</div>;

  return (
    // 💡 PERUBAHAN: Lebar halaman diubah menjadi max-w-7xl agar lega selayaknya Dashboard Pro
    <div className="max-w-7xl mx-auto pb-20 px-4 sm:px-8 xl:px-12">
      <Link
        href={`/dashboard/courses/${courseId}`}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-primary mb-8 transition-all"
      >
        <ArrowLeft size={16} /> Kembali ke Pengaturan Kelas
      </Link>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            Editor Materi Bab
          </h1>
          <p className="text-slate-500 font-medium mt-2">
            Kelola video, teks, dan hak akses murid secara detail.
          </p>
        </div>
        <div
          className={`px-5 py-2 rounded-2xl text-sm font-black flex items-center gap-2 ${
            chapter.isPublished
              ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
              : "bg-slate-50 text-slate-500 border border-slate-100"
          }`}
        >
          {chapter.isPublished ? (
            <CheckCircle2 size={16} />
          ) : (
            <AlertCircle size={16} />
          )}
          {chapter.isPublished ? "PUBLISHED" : "DRAFT MODE"}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          {/* ================= BOX 1: VIDEO ================= */}
          <section className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-brand-primary/10 text-brand-primary rounded-2xl">
                  <Video size={24} />
                </div>
                <h2 className="text-2xl font-bold text-slate-800">
                  Konten Video
                </h2>
              </div>
              {isUpdating && (
                <Loader2
                  className="animate-spin text-brand-primary"
                  size={20}
                />
              )}
            </div>

            {/* 💡 PERUBAHAN: Bioskop Mini & Tombol Melayang */}
            {chapter.videoUrl ? (
              <div className="group relative aspect-video w-full bg-slate-900 rounded-4xl overflow-hidden shadow-inner flex items-center justify-center">
                {/* Layar Video */}
                <video
                  src={chapter.videoUrl}
                  controls
                  controlsList="nodownload"
                  className="w-full h-full object-contain"
                />

                {/* Tombol Melayang Ganti Video (Muncul saat Hover) */}
                <button
                  onClick={() => videoInputRef.current?.click()}
                  className="absolute top-4 right-4 bg-white/95 backdrop-blur text-slate-800 px-5 py-2.5 rounded-2xl font-bold text-sm shadow-xl hover:bg-brand-primary hover:text-white transition-all flex items-center gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0"
                >
                  <UploadCloud size={18} /> Ganti Video
                </button>

                {/* Input File (Tersembunyi) */}
                <input
                  type="file"
                  ref={videoInputRef}
                  onChange={handleVideoUpload}
                  accept="video/*"
                  className="hidden"
                />
              </div>
            ) : (
              // Tampilan Upload Default (Jika belum ada video)
              <div
                onClick={() => videoInputRef.current?.click()}
                className="group relative aspect-video bg-slate-50 border-2 border-dashed border-slate-200 rounded-4xl flex flex-col items-center justify-center hover:bg-brand-primary/5 hover:border-brand-primary cursor-pointer transition-all overflow-hidden"
              >
                <UploadCloud
                  size={48}
                  className="text-slate-300 group-hover:text-brand-primary mb-4 transition-colors"
                />
                <p className="font-bold text-slate-600 group-hover:text-brand-primary">
                  Pilih Video Materi
                </p>
                <p className="text-sm text-slate-400 mt-1 italic">
                  Format MP4 (Recomended 1080p)
                </p>
                <input
                  type="file"
                  ref={videoInputRef}
                  onChange={handleVideoUpload}
                  accept="video/*"
                  className="hidden"
                />
              </div>
            )}
          </section>

          {/* ================= BOX 2: JUDUL & DESKRIPSI ================= */}
          <section className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-brand-primary/10 text-brand-primary rounded-2xl">
                <FileText size={24} />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">
                Detail Materi
              </h2>
            </div>

            <div className="space-y-6">
              <div>
                <label className="text-sm font-black text-slate-400 uppercase tracking-widest ml-1">
                  Judul Bab
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={() => onUpdate({ title })}
                  className="w-full mt-2 px-6 py-4 bg-slate-50 border-2 border-transparent focus:border-brand-primary focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-700"
                  placeholder="Masukkan judul materi..."
                />
              </div>
              <div>
                <label className="text-sm font-black text-slate-400 uppercase tracking-widest ml-1">
                  Deskripsi / Materi Teks
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onBlur={() => onUpdate({ description })}
                  rows={5}
                  className="w-full mt-2 px-6 py-4 bg-slate-50 border-2 border-transparent focus:border-brand-primary focus:bg-white rounded-2xl outline-none transition-all font-medium text-slate-600"
                  placeholder="Jelaskan apa yang akan dipelajari di bab ini..."
                />
              </div>
            </div>
          </section>
        </div>

        {/* ================= KOLOM KANAN: AKSES ================= */}
        <aside className="space-y-10">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 bg-brand-primary/10 text-brand-primary rounded-2xl">
                <Eye size={24} />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">
                Aksesibilitas
              </h2>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed mb-8 font-medium">
              Aktifkan opsi ini jika Anda ingin menjadikan bab ini sebagai
              **Preview Gratis** untuk calon murid.
            </p>

            <button
              onClick={() => onUpdate({ isFree: !chapter.isFree })}
              className={`w-full p-6 rounded-3xl border-2 transition-all flex items-center justify-between group ${
                chapter.isFree
                  ? "border-brand-primary bg-brand-primary/5 text-brand-primary"
                  : "border-slate-100 bg-slate-50 text-slate-400"
              }`}
            >
              <span className="font-black">Preview Gratis</span>
              <div
                className={`w-14 h-8 rounded-full relative transition-all ${
                  chapter.isFree ? "bg-brand-primary" : "bg-slate-200"
                }`}
              >
                <div
                  className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all shadow-md ${
                    chapter.isFree ? "right-1" : "left-1"
                  }`}
                />
              </div>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
