/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  PlayCircle,
  Loader2,
  FileText,
  CheckCircle,
  AlertCircle,
  X,
} from "lucide-react";

// ==========================================================================
// TYPES
// ==========================================================================
interface ChapterProgress {
  isCompleted: boolean;
}

interface Chapter {
  id: string;
  title: string;
  duration?: number;
  position: number;
  isPublished: boolean;
  videoUrl?: string;
  progress?: ChapterProgress[];
}

interface CourseDetail {
  id: string;
  title: string;
  description: string;
  price: number;
  imageUrl?: string;
  chapters?: Chapter[];
}

// ==========================================================================
// HELPERS
// ==========================================================================
function isChapterCompleted(chapter: Chapter): boolean {
  return chapter.progress?.[0]?.isCompleted === true;
}

function sortByPosition(chapters: Chapter[]): Chapter[] {
  return [...chapters].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
}

// ==========================================================================
// PAGE
// ==========================================================================
export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.courseId as string;

  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // State baru untuk fitur pendaftaran (Enrollment)
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isEnrollLoading, setIsEnrollLoading] = useState(false);

  useEffect(() => {
    if (!courseId) return;

    const fetchCourseDetail = async () => {
      try {
        setIsLoading(true);

        // Memanggil API kelas, materi, dan status pendaftaran secara bersamaan (Paralel)
        const [courseRes, chaptersRes, statusRes] = await Promise.all([
          api.get(`/courses/${courseId}`),
          api
            .get(`/courses/${courseId}/chapters`)
            .catch(() => ({ data: { data: [] } })),
          api
            .get(`/enrollments/status/${courseId}`)
            .catch(() => ({ data: { isEnrolled: false } })),
        ]);

        const courseData: CourseDetail = courseRes.data.data ?? courseRes.data;
        const chaptersList: Chapter[] =
          chaptersRes.data?.data ?? chaptersRes.data ?? [];

        const resolvedChapters =
          courseData.chapters && courseData.chapters.length > 0
            ? sortByPosition(courseData.chapters)
            : sortByPosition(
                (Array.isArray(chaptersList) ? chaptersList : []).filter(
                  (c) => c.isPublished,
                ),
              );

        setCourse({ ...courseData, chapters: resolvedChapters });

        // Menyimpan status pendaftaran siswa dari respons backend
        setIsEnrolled(
          statusRes.data.isEnrolled || statusRes.data.data?.isEnrolled || false,
        );
      } catch (error) {
        console.error("Failed to load course detail:", error);
        setErrorMessage(
          "Gagal memuat informasi kelas. Kelas mungkin sudah dihapus atau ditarik.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourseDetail();
  }, [courseId]);

  // Fungsi untuk menangani proses pendaftaran kelas
  const handleEnrollClick = async (e: React.MouseEvent) => {
    e.preventDefault();

    // Jika kelas berbayar, arahkan ke modal pembayaran
    if (course && course.price > 0) {
      setShowPaymentModal(true);
      return;
    }

    // Jika kelas gratis, eksekusi endpoint pendaftaran
    try {
      setIsEnrollLoading(true);

      // PERBAIKAN UTAMA: Mengirimkan data sebagai JSON (Request Body), bukan parameter URL
      await api.post("/enrollments", { courseId: courseId });

      setIsEnrolled(true);
      alert("Pendaftaran berhasil! Selamat belajar.");
    } catch (error: any) {
      if (error.response?.status === 409) {
        alert("Anda sudah terdaftar di kelas ini.");
        setIsEnrolled(true);
      } else {
        alert("Terjadi kesalahan saat mendaftar. Silakan coba lagi nanti.");
      }
    } finally {
      setIsEnrollLoading(false);
    }
  };

  // Fungsi perlindungan materi kelas
  const handleCourseAccess = (e: React.MouseEvent) => {
    if (!isEnrolled) {
      e.preventDefault();
      if (course && course.price > 0) {
        setShowPaymentModal(true);
      } else {
        alert(
          "Silakan klik tombol 'Ikuti Kelas' terlebih dahulu untuk dapat mengakses materi.",
        );
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <Loader2 size={48} className="animate-spin text-blue-600 mb-4" />
        <p className="text-slate-500 font-medium tracking-wide">
          Sedang menyiapkan ruang kelas...
        </p>
      </div>
    );
  }

  if (errorMessage || !course) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <FileText size={64} className="text-slate-300 mb-4" />
        <h2 className="text-2xl font-bold text-slate-800 mb-2">
          Waduh, Kelas Tidak Ditemukan
        </h2>
        <p className="text-slate-500 mb-8">{errorMessage}</p>
        <button
          onClick={() => router.push("/learn")}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-colors shadow-lg shadow-blue-600/20"
        >
          Kembali ke Katalog
        </button>
      </div>
    );
  }

  const firstChapter = course.chapters?.[0];
  const startLearningLink = firstChapter
    ? `/learn/${courseId}/chapters/${firstChapter.id}`
    : "#";

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20 relative">
      <PaymentModal
        show={showPaymentModal}
        price={course.price}
        onClose={() => setShowPaymentModal(false)}
      />

      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center gap-4">
          <Link
            href="/learn"
            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
          >
            <ArrowLeft size={24} />
          </Link>
          <span className="font-bold text-slate-800 text-lg">Detail Kelas</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="md:col-span-2 space-y-8">
          {/* Course Info */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-sm font-bold mb-4">
              <BookOpen size={16} />
              <span>SkolaTech {course.price > 0 ? "Premium" : "Gratis"}</span>
            </div>
            <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">
              {course.title || "Nama Kelas"}
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed">
              {course.description || "Deskripsi kelas belum ditambahkan."}
            </p>
          </div>

          {/* Syllabus */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">
              Silabus Pembelajaran
            </h2>
            <div className="space-y-4">
              {course.chapters && course.chapters.length > 0 ? (
                course.chapters.map((chapter, index) => (
                  <ChapterItem
                    key={chapter.id}
                    chapter={chapter}
                    index={index}
                    courseId={courseId}
                    onAccess={handleCourseAccess}
                  />
                ))
              ) : (
                <div className="p-6 border-2 border-dashed border-slate-200 rounded-2xl text-center">
                  <p className="text-slate-500 font-medium">
                    Belum ada materi di kelas ini. Instruktur sedang menyiapkan
                    konten.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="md:col-span-1">
          <div className="bg-white p-6 rounded-3xl shadow-lg border border-slate-100 sticky top-28">
            {/* Thumbnail */}
            <div className="w-full aspect-video bg-slate-900 rounded-2xl mb-6 flex items-center justify-center relative overflow-hidden group shadow-inner">
              {course.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={
                    course.imageUrl.startsWith("http")
                      ? course.imageUrl
                      : `http://localhost:5000${course.imageUrl}`
                  }
                  alt={course.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <PlayCircle
                  size={48}
                  className="text-white/80 group-hover:scale-110 transition-transform relative z-10"
                />
              )}
              <div className="absolute inset-0 bg-blue-900/20 group-hover:bg-transparent transition-colors z-0" />
            </div>

            {/* Price */}
            <div className="text-3xl font-black text-slate-900 mb-6">
              {course.price === 0
                ? "Gratis"
                : `Rp ${course.price.toLocaleString("id-ID")}`}
            </div>

            {/* CTA Button Rendition (Dinamis) */}
            {isEnrolled ? (
              <Link
                href={startLearningLink}
                onClick={(e) => {
                  if (!firstChapter) {
                    e.preventDefault();
                    alert(
                      "Instruktur belum menambahkan materi apapun di kelas ini.",
                    );
                  }
                }}
                className="w-full py-4 text-white font-black rounded-2xl shadow-lg transition-all duration-300 flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 hover:-translate-y-1"
              >
                Lanjutkan Belajar
              </Link>
            ) : (
              <button
                onClick={handleEnrollClick}
                disabled={isEnrollLoading}
                className={`w-full py-4 text-white font-black rounded-2xl shadow-lg transition-all duration-300 flex items-center justify-center 
                ${course.price > 0 ? "bg-slate-900 hover:bg-slate-800" : "bg-blue-600 hover:bg-blue-700 hover:-translate-y-1"} 
                ${isEnrollLoading ? "opacity-70 cursor-not-allowed" : ""}`}
              >
                {isEnrollLoading ? (
                  <Loader2 size={24} className="animate-spin" />
                ) : course.price > 0 ? (
                  "Beli Kelas Premium"
                ) : (
                  "Ikuti Kelas Gratis"
                )}
              </button>
            )}

            {/* Perks */}
            <ul className="mt-6 space-y-3 text-sm font-medium text-slate-600">
              {[
                "Akses Selamanya",
                "Sertifikat Kelulusan",
                "Forum Diskusi Grup",
              ].map((perk) => (
                <li key={perk} className="flex items-center gap-3">
                  <CheckCircle size={18} className="text-green-500 shrink-0" />
                  {perk}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================================================
// SUB-COMPONENTS
// ==========================================================================
function ChapterItem({
  chapter,
  index,
  courseId,
  onAccess,
}: {
  chapter: Chapter;
  index: number;
  courseId: string;
  onAccess: (e: React.MouseEvent) => void;
}) {
  const completed = isChapterCompleted(chapter);

  return (
    <Link
      href={`/learn/${courseId}/chapters/${chapter.id}`}
      onClick={onAccess}
      className={`flex items-center gap-4 p-4 rounded-2xl border transition-all group ${
        completed
          ? "border-emerald-200 bg-emerald-50/50 hover:border-emerald-400 hover:shadow-md"
          : "border-slate-200 hover:border-blue-500 hover:shadow-md"
      }`}
    >
      <div
        className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors shrink-0 ${
          completed
            ? "bg-emerald-100 text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white"
            : "bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white"
        }`}
      >
        <PlayCircle size={24} />
      </div>

      <div className="flex-1 min-w-0">
        <h3
          className={`font-bold text-lg truncate transition-colors ${
            completed
              ? "text-emerald-900"
              : "text-slate-800 group-hover:text-blue-600"
          }`}
        >
          Bab {index + 1}: {chapter.title}
        </h3>
        <p
          className={`text-sm flex items-center gap-2 mt-1 ${
            completed ? "text-emerald-600/80" : "text-slate-500"
          }`}
        >
          <Clock size={14} />
          {chapter.videoUrl ? "Materi Video" : "Materi Teks"}
        </p>
      </div>

      <CheckCircle
        size={24}
        className={
          completed
            ? "text-emerald-500 shrink-0"
            : "text-slate-300 group-hover:text-slate-400 shrink-0"
        }
      />
    </Link>
  );
}

function PaymentModal({
  show,
  price,
  onClose,
}: {
  show: boolean;
  price: number;
  onClose: () => void;
}) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative animate-in fade-in zoom-in duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
        >
          <X size={24} />
        </button>

        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
          <AlertCircle size={32} />
        </div>

        <h3 className="text-2xl font-black text-slate-900 mb-2">
          Akses Premium Terkunci
        </h3>
        <p className="text-slate-600 leading-relaxed mb-8">
          Fitur Payment Gateway sedang dalam tahap integrasi sistem. Untuk
          melakukan pembelian kelas seharga{" "}
          <strong className="text-slate-900">
            Rp {price.toLocaleString("id-ID")}
          </strong>{" "}
          ini, silakan hubungi Admin atau Guru.
        </p>

        <button
          onClick={onClose}
          className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-colors"
        >
          Saya Mengerti
        </button>
      </div>
    </div>
  );
}
