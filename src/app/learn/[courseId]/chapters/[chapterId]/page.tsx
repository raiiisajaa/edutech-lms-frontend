"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import {
  ArrowLeft,
  PlayCircle,
  CheckCircle,
  BookOpen,
  Loader2,
  AlertTriangle,
} from "lucide-react";

// ==========================================================================
// TIPE DATA (Diperketat & Dilengkapi Properti Position)
// ==========================================================================
interface Chapter {
  id: string;
  title: string;
  videoUrl?: string;
  description?: string;
  duration?: number;
  position?: number;
  isPublished: boolean;
}

interface Course {
  id: string;
  title: string;
  chapters?: Chapter[];
}

export default function StudentVideoPlayerPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.courseId as string;
  const chapterId = params.chapterId as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [currentChapter, setCurrentChapter] = useState<Chapter | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [isCompleted, setIsCompleted] = useState(false);
  const [isMarking, setIsMarking] = useState(false);

  useEffect(() => {
    const fetchClassAndChapterData = async () => {
      try {
        setIsLoading(true);

        // 1. Ambil Data Kelas beserta bab di dalamnya
        const courseRes = await api.get(`/courses/${courseId}`);
        const courseData = courseRes.data.data || courseRes.data;

        // Memastikan bab diurutkan berdasarkan posisi standar
        if (courseData.chapters && Array.isArray(courseData.chapters)) {
          courseData.chapters.sort(
            (a: Chapter, b: Chapter) => (a.position ?? 0) - (b.position ?? 0),
          );
        }
        setCourse(courseData);

        // 2. Tentukan Bab yang Sedang Diputar
        if (courseData.chapters && courseData.chapters.length > 0) {
          const foundChapter = courseData.chapters.find(
            (c: Chapter) => c.id === chapterId || c.id.toString() === chapterId,
          );
          setCurrentChapter(foundChapter || courseData.chapters[0]);
        }

        // 3. Ambil data progress murid untuk bab ini
        const progressRes = await api.get(`/progress/${chapterId}`);
        setIsCompleted(progressRes.data?.isCompleted || false);
      } catch (error) {
        console.error("Gagal memuat data kelas atau progres:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (courseId && chapterId) {
      fetchClassAndChapterData();
    }
  }, [courseId, chapterId]);

  const handleToggleComplete = async () => {
    setIsMarking(true);
    try {
      const response = await api.post(`/progress/${chapterId}/toggle`);
      const newStatus = response.data?.isCompleted ?? !isCompleted;
      setIsCompleted(newStatus);

      if (newStatus === true) {
        router.push(`/learn/${courseId}`);
      }
    } catch (error) {
      console.error("Gagal mengubah status progres:", error);
    } finally {
      setIsMarking(false);
    }
  };

  // Resolusi URL Video Pintar (Mendukung YouTube & File Lokal NestJS)
  const resolveVideoSource = (url?: string) => {
    if (!url) return null;

    if (url.includes("youtube.com/watch?v=")) {
      return url.replace("watch?v=", "embed/");
    }
    if (url.includes("youtu.be/")) {
      return url.replace("youtu.be/", "youtube.com/embed/");
    }
    if (url.startsWith("/uploads")) {
      return `http://localhost:5000${url}`;
    }

    return url;
  };

  const videoSrc = resolveVideoSource(currentChapter?.videoUrl);
  const isYouTube = videoSrc?.includes("youtube.com/embed");

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
        <Loader2 size={48} className="animate-spin text-blue-500 mb-4" />
        <p className="text-slate-400 font-medium tracking-widest uppercase text-sm">
          Menyiapkan Ruang Teater...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-200 pb-20">
      {/* Navbar Nonton */}
      <div className="bg-slate-900 border-b border-slate-800 sticky top-0 z-20 px-6 h-16 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-4">
          <Link
            href={`/learn/${courseId}`}
            className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white"
          >
            <ArrowLeft size={20} />
          </Link>
          <span className="font-bold text-white truncate max-w-50 md:max-w-md flex items-center gap-2">
            <BookOpen size={18} className="text-blue-500" />
            {course?.title || "Kelas SkolaTech"}
          </span>
        </div>

        <button
          onClick={handleToggleComplete}
          disabled={isMarking}
          className={`px-5 py-2 text-sm font-bold rounded-xl transition-all shadow-lg flex items-center gap-2 
            ${
              isCompleted
                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20"
                : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/20"
            } 
            disabled:opacity-70 disabled:cursor-not-allowed`}
        >
          {isMarking ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <CheckCircle
              size={16}
              className={isCompleted ? "text-emerald-200" : ""}
            />
          )}
          {isCompleted ? "Telah Selesai" : "Tandai Selesai"}
        </button>
      </div>

      {/* Main Content Ruang Kelas */}
      <div className="max-w-7xl mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* KOLOM KIRI: Layar Video Utama */}
        <div className="lg:col-span-2 space-y-6">
          <div className="w-full aspect-video bg-black rounded-2xl overflow-hidden border border-slate-800 shadow-2xl relative">
            {!videoSrc ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900">
                <AlertTriangle size={48} className="text-amber-500 mb-4" />
                <p className="text-slate-400 font-medium">
                  Video belum ditambahkan oleh instruktur.
                </p>
              </div>
            ) : isYouTube ? (
              <iframe
                src={videoSrc}
                className="w-full h-full"
                title="SkolaTech Video Player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            ) : (
              <video
                key={videoSrc}
                src={videoSrc}
                controls
                className="w-full h-full object-contain"
                controlsList="nodownload"
              >
                Browser Anda tidak mendukung tag video.
              </video>
            )}
          </div>

          {/* Deskripsi Materi */}
          <div className="bg-slate-900 p-6 md:p-8 rounded-2xl border border-slate-800">
            <h1 className="text-2xl md:text-3xl font-black text-white mb-4 leading-tight">
              {currentChapter?.title || "Judul Materi"}
            </h1>
            <div className="prose prose-invert max-w-none">
              <p className="text-slate-400 leading-relaxed text-lg">
                {currentChapter?.description ||
                  "Deskripsi materi belum tersedia. Silakan tonton video di atas untuk memahami konsep yang diajarkan pada bab ini."}
              </p>
            </div>
          </div>
        </div>

        {/* KOLOM KANAN: Daftar Putar */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sticky top-24">
            <h3 className="font-bold text-white mb-5 text-lg border-b border-slate-800 pb-4">
              Daftar Materi Kelas
            </h3>

            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
              {course?.chapters && course.chapters.length > 0 ? (
                course.chapters
                  .filter((c: Chapter) => c.isPublished === true)
                  .map((chapter: Chapter, index: number) => {
                    const isActive = chapterId === chapter.id;

                    return (
                      <Link
                        href={`/learn/${courseId}/chapters/${chapter.id}`}
                        key={chapter.id}
                        className={`block p-4 border rounded-xl cursor-pointer transition-all ${
                          isActive
                            ? "bg-blue-600/10 border-blue-500/50"
                            : "bg-slate-800/50 hover:bg-slate-800 border-transparent opacity-70 hover:opacity-100"
                        }`}
                      >
                        <p
                          className={`text-sm font-bold mb-1 ${isActive ? "text-blue-400" : "text-slate-300"}`}
                        >
                          Bab {index + 1}: {chapter.title}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          {isActive ? (
                            <span className="text-xs text-blue-500 font-bold flex items-center gap-1">
                              <PlayCircle size={14} className="animate-pulse" />{" "}
                              Sedang diputar
                            </span>
                          ) : (
                            <span className="text-xs text-slate-500 font-medium">
                              Klik untuk menonton
                            </span>
                          )}
                          <span className="text-xs text-slate-500 bg-slate-800/80 px-2 py-1 rounded">
                            {chapter.duration || 10} Menit
                          </span>
                        </div>
                      </Link>
                    );
                  })
              ) : (
                <p className="text-slate-500 text-sm italic">
                  Belum ada bab yang ditambahkan.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
