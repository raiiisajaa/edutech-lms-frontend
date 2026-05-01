"use client";

// ==========================================
// src/app/learn/page.tsx
// Halaman Katalog Kelas untuk Siswa
// ==========================================

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { Loader2, Search, BookOpen, User, PlayCircle } from "lucide-react";

// ==========================================
// TYPE — Struktur data kelas dari API
// ==========================================
interface Course {
  id: string;
  title: string;
  description: string | null;
  price: number;
  slug: string;
  teacher: {
    name: string;
  };
  _count: {
    chapters: number; // jumlah bab di dalam kelas
  };
}

// ==========================================
// HELPER — Format harga ke Rupiah
// ==========================================
function formatPrice(price: number): string {
  if (price === 0) return "GRATIS";
  return `Rp ${price.toLocaleString("id-ID")}`;
}

// ==========================================
// COMPONENT — Card satu kelas
// ==========================================
function CourseCard({ course }: { course: Course }) {
  return (
    <Link href={`/learn/${course.id}`} className="group">
      <article className="bg-white rounded-3xl p-6 border-2 border-slate-100 hover:border-brand-primary/30 hover:shadow-2xl hover:shadow-brand-primary/10 transition-all duration-300 flex flex-col h-full relative overflow-hidden">
        {/* Badge Harga */}
        <div className="absolute top-6 right-6 z-10 bg-white/90 backdrop-blur px-4 py-1.5 rounded-full text-sm font-black text-emerald-600 shadow-sm border border-emerald-100">
          {formatPrice(course.price)}
        </div>

        {/* Thumbnail Placeholder */}
        <div className="aspect-video bg-linear-to-br from-slate-100 to-slate-200 rounded-2xl mb-6 flex items-center justify-center group-hover:scale-[1.02] transition-transform duration-300">
          <PlayCircle
            size={48}
            className="text-slate-300 group-hover:text-brand-primary/50 transition-colors"
          />
        </div>

        {/* Konten Kelas */}
        <div className="flex flex-col grow">
          <h3 className="text-xl font-bold text-slate-800 mb-2 line-clamp-2 group-hover:text-brand-primary transition-colors">
            {course.title}
          </h3>
          <p className="text-slate-500 text-sm mb-6 line-clamp-2">
            {course.description ?? "Tidak ada deskripsi tersedia."}
          </p>

          {/* Footer Card — Meta & Tombol */}
          <div className="mt-auto space-y-4">
            {/* Meta: Jumlah Bab & Nama Guru */}
            <div className="flex items-center gap-4 text-sm font-medium text-slate-500">
              <div className="flex items-center gap-1.5">
                <BookOpen size={16} className="text-brand-primary" />
                <span>{course._count.chapters} Bab</span>
              </div>
              <div className="flex items-center gap-1.5">
                <User size={16} className="text-brand-primary" />
                <span className="truncate max-w-30">{course.teacher.name}</span>
              </div>
            </div>

            {/* Tombol Mulai Belajar */}
            <button className="w-full py-3.5 bg-slate-50 text-brand-primary font-bold rounded-xl group-hover:bg-brand-primary group-hover:text-white transition-colors duration-300">
              Mulai Belajar
            </button>
          </div>
        </div>
      </article>
    </Link>
  );
}

// ==========================================
// COMPONENT — State kosong (tidak ada kelas)
// ==========================================
function EmptyState() {
  return (
    <div className="text-center py-32 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm">
      <BookOpen size={48} className="mx-auto text-slate-300 mb-4" />
      <h3 className="text-2xl font-bold text-slate-700 mb-2">
        Belum ada kelas tersedia
      </h3>
      <p className="text-slate-500">
        Guru-guru sedang sibuk menyiapkan materi terbaik untuk Anda.
      </p>
    </div>
  );
}

// ==========================================
// COMPONENT — State loading
// ==========================================
function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-32">
      <Loader2 className="animate-spin text-brand-primary h-12 w-12 mb-4" />
      <p className="text-slate-400 font-medium">Mencari kelas terbaik...</p>
    </div>
  );
}

// ==========================================
// PAGE — Halaman utama katalog
// ==========================================
export default function StudentCatalogPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch kelas dengan debounce 500ms agar tidak spam request saat user mengetik
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await api.get(`/courses?search=${searchQuery}`);
        setCourses(response.data.data);
      } catch (error) {
        console.error("Gagal memuat katalog:", error);
      } finally {
        setIsLoading(false);
      }
    };

    const debounce = setTimeout(fetchCourses, 500);
    return () => clearTimeout(debounce); // cleanup saat searchQuery berubah
  }, [searchQuery]);

  return (
    <main className="min-h-screen bg-slate-50 pt-10 pb-20 px-4 sm:px-8 xl:px-12">
      <div className="max-w-7xl mx-auto">
        {/* ── Header & Search ── */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">
              Katalog Belajar 🚀
            </h1>
            <p className="text-slate-500 font-medium text-lg">
              Eksplorasi ilmu baru dan tingkatkan skill Anda hari ini.
            </p>
          </div>

          {/* Search Bar dengan debounce */}
          <div className="relative w-full md:w-96">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search size={20} className="text-slate-400" />
            </div>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-4 bg-white border-2 border-slate-100 focus:border-brand-primary rounded-2xl outline-none transition-all font-medium text-slate-700 shadow-sm"
              placeholder="Cari kelas impianmu..."
              aria-label="Cari kelas"
            />
          </div>
        </header>

        {/* ── Konten Utama ── */}
        <section aria-label="Daftar kelas">
          {isLoading ? (
            <LoadingState />
          ) : courses.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
