import type { Metadata } from "next";
// 1. Ganti import Inter menjadi Poppins
import { Poppins } from "next/font/google";
import "./globals.css";

// 2. Konfigurasi Poppins (Pilih ketebalan yang dibutuhkan)
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: "EduTech LMS",
  description: "Platform Manajemen Pembelajaran Modern",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      {/* 3. Terapkan variabel font ke body */}
      <body
        className={`${poppins.variable} font-sans antialiased bg-slate-50 text-slate-900`}
      >
        {children}
      </body>
    </html>
  );
}
