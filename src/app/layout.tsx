import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google"; // 1. IMPORT FONT BARU
import "./globals.css";

// 2. KONFIGURASI PLUS JAKARTA SANS
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap", // Memastikan teks tetap terlihat sebelum font selesai dimuat
  variable: "--font-plus-jakarta", // (Opsional) Berguna jika Anda mengatur Tailwind custom
});

export const metadata: Metadata = {
  title: "EduTech - Learning Management System",
  description: "Platform belajar tanpa batas",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      {/* 3. SUNTIKKAN FONT KE DALAM BODY APLIKASI */}
      <body
        className={`${plusJakarta.className} antialiased text-slate-900 bg-slate-50`}
      >
        {children}
      </body>
    </html>
  );
}
