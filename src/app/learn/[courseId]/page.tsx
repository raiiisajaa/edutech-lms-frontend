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

interface CourseDetail {
  id: string;
  title: string;
  description: string;
  price: number;
  chapters?: unknown[];
}

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.courseId;

  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // STATE BARU: Untuk mengontrol munculnya Pop-up Pembayaran
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    const fetchCourseDetail = async () => {
      try {
        const response = await api.get(`/courses/${courseId}`);
        setCourse(response.data.data || response.data);
      } catch (error) {
        console.error("Gagal memuat detail kelas:", error);
        setErrorMessage(
          "Gagal memuat informasi kelas. Kelas mungkin sudah dihapus.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    if (courseId) {
      fetchCourseDetail();
    }
  }, [courseId]);

  // FUNGSI SATPAM SENIOR: Pengecek Akses Gembok
  const handleCourseAccess = (e: React.MouseEvent) => {
    // Jika harga lebih dari Rp 0 (Berbayar)
    if (course && course.price > 0) {
      e.preventDefault(); // Tahan! Jangan pindah halaman
      setShowPaymentModal(true); // Munculkan pop-up elegan
    }
    // Jika gratis (0), biarkan e.preventDefault() tidak dipanggil, sehingga otomatis pindah halaman
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <Loader2 size={48} className="animate-spin text-blue-600 mb-4" />
        <p className="text-slate-500 font-medium">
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
          className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold"
        >
          Kembali ke Katalog
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20 relative">
      {/* --- KOMPONEN POP-UP MODAL (Hanya muncul jika showPaymentModal === true) --- */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setShowPaymentModal(false)}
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
                Rp {course.price.toLocaleString("id-ID")}
              </strong>{" "}
              ini, silakan hubungi Admin atau Guru yang bersangkutan.
            </p>

            <button
              onClick={() => setShowPaymentModal(false)}
              className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-colors"
            >
              Saya Mengerti
            </button>
          </div>
        </div>
      )}
      {/* ------------------------------------------------------------------------- */}

      {/* Header Navigasi */}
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
        {/* KOLOM KIRI: Informasi Utama Kelas */}
        <div className="md:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-sm font-bold mb-4">
              <BookOpen size={16} />
              <span>SkolaTech {course.price > 0 ? "Premium" : "Gratis"}</span>
            </div>
            <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">
              {course.title || "Nama Kelas"}
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed">
              {course.description ||
                "Deskripsi kelas belum ditambahkan oleh instruktur. Kelas ini akan membahas fondasi penting dari materi yang bersangkutan."}
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">
              Silabus Pembelajaran
            </h2>

            <div className="space-y-4">
              {/* KABEL NAVIGASI 1: Pasang fungsi handleCourseAccess di sini */}
              <Link
                href={`/learn/${courseId}/chapters/bab-1`}
                onClick={handleCourseAccess}
                className="flex items-center gap-4 p-4 rounded-2xl border border-slate-200 hover:border-blue-500 hover:shadow-md transition-all group"
              >
                <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <PlayCircle size={24} />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-800 text-lg group-hover:text-blue-600 transition-colors">
                    Bab 1: Pengenalan Materi
                  </h3>
                  <p className="text-sm text-slate-500 flex items-center gap-2 mt-1">
                    <Clock size={14} /> 15 Menit Belajar
                  </p>
                </div>
                <CheckCircle size={24} className="text-slate-300" />
              </Link>
            </div>
          </div>
        </div>

        {/* KOLOM KANAN: Panel Aksi (Floating) */}
        <div className="md:col-span-1">
          <div className="bg-white p-6 rounded-3xl shadow-lg border border-slate-100 sticky top-28">
            <div className="w-full aspect-video bg-slate-900 rounded-2xl mb-6 flex items-center justify-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-blue-600/20 group-hover:bg-transparent transition-colors"></div>
              <PlayCircle
                size={48}
                className="text-white/80 group-hover:scale-110 transition-transform"
              />
            </div>

            <div className="text-3xl font-black text-slate-900 mb-6">
              {course.price === 0
                ? "Gratis"
                : `Rp ${course.price?.toLocaleString("id-ID")}`}
            </div>

            {/* KABEL NAVIGASI 2: Pasang fungsi handleCourseAccess dan ubah teks dinamis */}
            <Link
              href={`/learn/${courseId}/chapters/bab-1`}
              onClick={handleCourseAccess}
              className={`w-full py-4 text-white font-black rounded-2xl shadow-lg transition-all duration-300 flex items-center justify-center ${
                course.price > 0
                  ? "bg-slate-900 hover:bg-slate-800 shadow-slate-900/20"
                  : "bg-blue-600 hover:bg-blue-700 shadow-blue-600/20 hover:-translate-y-1"
              }`}
            >
              {course.price > 0
                ? "Beli Kelas Premium"
                : "Mulai Belajar Sekarang"}
            </Link>

            <ul className="mt-6 space-y-3 text-sm font-medium text-slate-600">
              <li className="flex items-center gap-3">
                <CheckCircle size={18} className="text-green-500" /> Akses
                Selamanya
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle size={18} className="text-green-500" /> Sertifikat
                Kelulusan
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle size={18} className="text-green-500" /> Forum
                Diskusi Grup
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
