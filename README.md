# EduTech LMS - Frontend Application 🎓

Aplikasi antarmuka (Frontend) untuk Learning Management System (LMS) modern, dirancang dengan pendekatan UI/UX yang _Clean & Minimalist_. Proyek ini difokuskan pada skalabilitas tinggi menggunakan arsitektur modular.

## 🚀 Tech Stack Utama

- **Framework:** Next.js 15+ (App Router)
- **Styling:** Tailwind CSS v4
- **Bahasa:** TypeScript
- **Tipografi:** Poppins (Google Fonts)
- **Ikon:** Lucide React
- **HTTP Client:** Axios

## 🏗️ Arsitektur (Feature-Sliced Design)

Proyek ini mengadopsi pemisahan struktur folder (_Separation of Concerns_) untuk standar skala _Enterprise_:

- `src/app`: Konfigurasi Routing & Halaman Utama.
- `src/components/features`: Komponen spesifik per fitur (Auth, Dashboard).
- `src/components/layout`: Kerangka UI utama (Sidebar, Layout Keamanan).
- `src/hooks`: Logika sistem terpisah (seperti Auth/JWT checker).
- `src/constants`: Penyimpanan variabel statis dan API endpoint.

## 🔐 Fitur Saat Ini

- **Authentication:** Sistem Login terintegrasi dengan API Backend.
- **Security:** Proteksi rute halaman menggunakan JWT Token (Disimpan via LocalStorage).
- **UI/UX:** Dashboard ringkasan kelas dengan desain _soft-shadow_ dan _responsive layout_.

## ⚙️ Cara Menjalankan (Local Development)

1. Clone repository ini.
2. Jalankan `npm install` untuk mengunduh dependencies.
3. Jalankan `npm run dev` untuk memulai development server di `localhost:3000`.
