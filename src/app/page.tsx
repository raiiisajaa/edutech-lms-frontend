import Link from "next/link";
import { BookOpen } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 text-center p-4">
      <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg mb-6">
        <BookOpen size={32} className="text-white" />
      </div>
      <h1 className="text-5xl font-bold text-slate-900 mb-4">
        Selamat Datang di <span className="text-blue-600">SkolaTech</span>
      </h1>
      <p className="text-xl text-slate-600 mb-8 max-w-2xl">
        Platform Learning Management System (LMS) Modern untuk sekolah tingkat
        SMP dan SMA.
      </p>

      <Link
        href="/login"
        className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition shadow-md"
      >
        Masuk ke Portal SkolaTech
      </Link>
    </div>
  );
}
