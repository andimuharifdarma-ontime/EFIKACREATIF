# Efika Creative — Integrated Digital Platform

Platform web terintegrasi untuk **Efika Creative Studio** yang menyatukan Website Publik bebas login, Tautan Khusus SOP & DP 50%, Portal Klien, Portal Admin Operasional, dan Portal Tim Desain dalam satu arsitektur modular berbasis **Next.js 15 (App Router) + React 19 + Tailwind CSS v4 + Supabase + Gemini API**.

## Arsitektur 5 Zona & Kode Layar (Sesuai Figma ACC v7.0)

| Zona | Route Utama | Tema Aksen | Fokus Fungsional |
| :--- | :--- | :--- | :--- |
| **01 · Website Publik** | `/`, `/layanan`, `/portofolio`, `/konsultasi`, `/artikel`, `/ai` | Warm Canvas + Coral `#FF4632` | 100% bebas login, Efika AI 24/7, Form Brief → `ModalPengajuanTerkirim` + WA pre-filled |
| **01B · Deal Link Khusus** | `/deal/[token]` (`D-01..D-03`) | Dedicated (Tanpa Navbar Publik) | Quotation PDF, Persetujuan SOP + Opsi NDA, DP 50% (Transfer/QRIS/Tunai), Auto-Account Klien |
| **Auth Terpadu** | `/login`, `/ganti-password`, `/lupa-password`, `/reset-password` | Minimalist Split Card | Multi-peran, Forced First-Login Password Change (`D-05`), Reset Email gratis + fallback WA Admin |
| **02 · Portal Klien** | `/client`, `/client/proyek`, `/client/revisi`, `/client/pembayaran`, `/client/jadwal`, `/client/profil` | Linen `#FAF5F2` + Coral `#FF4632` | Tracking 5 milestone, Preview View-Only Figma/Drive, Revisi langsung ke Studio (`FR-09`), Kunci Master `.ZIP` hingga 100% + Lunas, Guard NDA |
| **03 · Portal Admin** | `/admin`, `/admin/leads`, `/admin/klien`, `/admin/proyek`, `/admin/pembayaran`, `/admin/jadwal`, `/admin/insentif`, `/admin/akun`, `/admin/pengaturan` | Dark `#202020` + Blue `#0056F3` | CRM Leads, Generator Tautan Deal (`ModalLinkPenawaranSiap`), Verifikasi DP & Pelunasan (buka Master `.ZIP` & insentif), Manajemen Akun & Reset PW |
| **04 · Portal Tim Desain** | `/studio`, `/studio/proyek/[id]`, `/studio/tugas`, `/studio/file`, `/studio/revisi`, `/studio/kalender`, `/studio/insentif`, `/studio/publikasi` | Dark `#161618` + Orange `#FF8528` | Grid urgensi deadline, Plotting PIC Desainer (`Creative Director`), Upload versi Figma/Drive, Kotak Revisi langsung dari Klien, Guard NDA Portofolio (`T-08`) |

## Menjalankan Secara Lokal (Demo Mode Langsung Jalan)

Aplikasi mendukung **Interactive Demo Mode** (menggunakan `localStorage` sinkron lintas portal) sehingga seluruh alur **Publik → Deal Link → Admin → Studio → Klien** langsung bisa diuji tanpa harus menyiapkan kredensial terlebih dahulu.

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

### Menjalankan dengan Supabase & Gemini API (Mode Produksi)

1. Salin `.env.example` menjadi `.env.local` dan isi variabel berikut:
   - `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-side only)
   - `GEMINI_API_KEY` (untuk Efika AI 24/7; otomatis fallback ke basis pengetahuan lokal bila kosong)
   - `NEXT_PUBLIC_ADMIN_WA_PHONE` (default: `6281382670872`)
2. Jalankan migrasi SQL secara berurutan di Supabase SQL Editor:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/seed.sql` (opsional untuk data contoh)

## Skrip Verifikasi & Guardrail Modularitas

Sesuai `AGENTS.md`, proyek ini menjaga setiap halaman ≤ 200 baris dan setiap komponen ≤ 300 baris:

```bash
npm run typecheck         # Validasi TypeScript strict
npm test                  # Unit test aturan bisnis & gerbang keamanan API
npm run build             # Production build Next.js 15
npm run check:modularity  # Audit ukuran baris seluruh file di src/
```
