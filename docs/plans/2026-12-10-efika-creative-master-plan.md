# Efika Creative — Master Application Architecture & Implementation Plan

> **For agentic workers:** Gunakan skill `modular-refactor-guard`, `composition-patterns`, `react-best-practices`, `ui-ux-pro-max`, `web-design-guidelines`, `anti-slop-design`, `security-audit`, dan `verification-before-completion` di setiap fase. Setiap fase harus diakhiri dengan build + test + `check-file-sizes.sh src` (0 FAIL) dan commit bersih ke repository.

**Goal:** Membangun aplikasi web terintegrasi **Efika Creative** yang ramah pengguna (eksternal & internal), 100% sesuai desain Figma **v7.0** yang sudah di-ACC (`EFIKA-CREATIF` / `sgdT05T5jcxNTThXyTSOVU`), seluruh **FR-01 s.d. FR-10**, **NFR-01 s.d. NFR-09**, dan keputusan rapat 27 Nov 2026 — dengan struktur kode modular (anti-monolith, tanpa file 1.000+ baris).

**Target Workspace & Repo:**
- **Folder Proyek:** `/Users/andisaputra/Documents/KULIAH/Semester 3/CAPSTONE`
- **GitHub Remote:** `https://github.com/andimuharifdarma-ontime/EFIKACREATIF.git`
- **Referensi Desain (ACC — Single Source of Truth):**
  - **Figma `EFIKA-CREATIF` v7.0:** `https://www.figma.com/design/sgdT05T5jcxNTThXyTSOVU/EFIKA-CREATIF` (`fileKey: sgdT05T5jcxNTThXyTSOVU`)
    - `00 — Customer Journey & Design System` (`pageId: 236:2`)
    - `01 — Website Publik & Alur Order` (`pageId: 211:3`)
    - `01B — Tautan Khusus SOP & Pembayaran` (`pageId: 301:2`)
    - `02 — Portal Klien (Customer)` (`pageId: 211:4`)
    - `03 — Portal Admin (Operasional)` (`pageId: 211:5`)
    - `04 — Portal Tim Desain (Studio)` (`pageId: 211:6`)
  - **Riwayat Desain & Konteks Rapat:** Percakapan [Installing Anti Slop Design Skill](conversation://a617740e-11d1-4f06-9e58-9deccb879e1b)
  - **Protokol Design-to-Code:** Sebelum membangun setiap layar/portal, wajib mengambil konteks langsung dari frame Figma terkait (`figma-design-to-code` + `get_design_context` / `get_screenshot`) agar implementasi konsisten dengan desain v7.0 yang sudah di-ACC.
- **Referensi PRD:** Laporan Akhir Capstone Bab IV (`FR-01..FR-10`, `NFR-01..NFR-09`, BPMN *To-Be*, ERD, Sequence Diagrams) + Keputusan Rapat Validasi 27 Nov 2026

---

## 1. Tech Stack & Arsitektur Sistem

**Architecture:** Aplikasi *full-stack modular* berbasis **Next.js App Router** (TypeScript) dengan **Route Groups** terpisah per peran (`(public)`, `(deal)`, `(auth)`, `(client)`, `(admin)`, `(studio)`), lapisan domain **Feature-First** (`src/features/<domain>`), serta **Supabase** (PostgreSQL + RLS + Auth + Storage) dan **Google Gemini API** untuk Efika AI Assistant 24/7.

| Layer | Pilihan Teknologi | Alasan & Keselarasan PRD |
| :--- | :--- | :--- |
| **Framework & Bahasa** | **Next.js 15 (App Router) + TypeScript (Strict)** | SSR/SSG untuk SEO halaman publik (`NFR-02`), loading < 3 detik (`NFR-01`), pemisahan bersih Server/Client Component. |
| **Styling & Design System** | **Tailwind CSS v4 + shadcn/ui + Lucide React** | Token warna resmi Efika (`#FF4632`, `#FF8528`, `#0056F3`, `#202020`, `#F8ECE7`, `#FAF8F5`) & font **`Rethink Sans`** via `next/font/google`. |
| **Database, Auth & Storage** | **Supabase** (PostgreSQL + Auth + Storage + RLS) | Mendukung RBAC (`NFR-03`), isolasi data per akun (`NFR-06`), Signed URL terkunci untuk Master `.ZIP`, dan reset password email **Rp 0** via Custom SMTP (**Resend** / **Brevo**). |
| **Validasi & Form** | **React Hook Form + Zod** | Validasi konsisten client & server dengan microcopy error Bahasa Indonesia yang ramah usia 30–40 tahun. |
| **Tabel & State Async** | **TanStack Query + TanStack Table** | Pencarian/filter instan di Portal Admin (`A-01..A-09`) & Tim Desain (`T-01..T-08`) tanpa menumpuk kode di file halaman. |
| **PDF Engine** | **`@react-pdf/renderer`** (Server Route Handler) | Generate **Quotation PDF**, **Kuitansi DP PDF**, dan **Invoice Lunas PDF** otomatis di server (`FR-03`). |
| **AI Chatbot 24/7** | **Google Gemini API (`@google/genai`)** | Menjawab FAQ, memberi kartu rekomendasi portofolio dari DB, & tombol eskalasi WA (`FR-08`, `NFR-08`). |
| **WhatsApp & Kalender** | **Pre-filled `wa.me` Links** (`081382670872` / env var) + **Google Calendar `.ics` / Link** | Biaya **Rp 0/bulan**, tanpa risiko banned API WA tidak resmi, pesan brief/link/reset sudah terketik otomatis. |
| **Testing & Audit** | **Vitest + Playwright + `check-file-sizes.sh` + Cloudflare `security-audit`** | Menjaga kualitas alur E2E, batas baris kode, dan keamanan sebelum deploy ke **Vercel**. |

---

## 2. Global Constraints (Wajib di Seluruh Fase)

1. **Anti-Monolith (`AGENTS.md`):** Route `page.tsx` **≤ 200 baris** (*thin orchestrator*), Komponen UI **≤ 300 baris**, Hook/Service/Schema **≤ 200–250 baris**. Wajib lolos `bash .agents/skills/modular-refactor-guard/scripts/check-file-sizes.sh src`.
2. **Design System Resmi Efika:** 100% font **`Rethink Sans`**, 100% ikon **`Lucide`** (`strokeWidth={1.75}`, 0 emoji mentah), warna peran konsisten (**Coral `#FF4632`** Publik & Klien, **Electric Blue `#0056F3`** Admin, **Princeton Orange `#FF8528`** Tim Desain), dan seluruh modal memakai **backdrop blur + scrim gelap (`backdrop-blur-md bg-black/45`)**.
3. **Bahasa & UX Ramah Pengguna:** 100% Bahasa Indonesia yang bersih, ringkas, *mobile-first* (touch target ≥ 44×44 px, WCAG AA ≥ 4.5:1), lengkap dengan *loading skeleton*, *empty state*, dan konfirmasi aksi destruktif.
4. **Aturan Bisnis Hasil Rapat 27 Nov & ACC Figma v7.0:**
   - Website publik **100% bebas login** (tidak ada registrasi publik).
   - Form `P-05` mengarah ke **Modal Konfirmasi + WA pre-filled**, **bukan** langsung ke halaman pembayaran.
   - Tautan Khusus SOP & Pembayaran (`/deal/[token]` — `Page 01B`) **terpisah tanpa navbar publik**, hanya valid untuk email terdaftar (`NFR-03`).
   - **Auto-Create Akun Klien** hanya dipicu saat **Verifikasi DP 50% Sah** (bukan saat pelunasan!), dengan flag `must_change_password = true` → wajib ganti password di `/auth/change-password` (`D-05`).
   - **Lupa Password:** Reset mandiri via Email (Supabase Auth + Custom SMTP gratis) + tombol cadangan bantuan WA Admin (`A-09`).
   - **Revisi Klien (`FR-09`):** Mengalir langsung **Klien (`C-04`) ↔ Tim Desain (`T-05`)**, tidak membebani modul Admin.
   - **Kunci Master File (`Sequence #4`):** Sebelum Lunas 100%, klien hanya bisa membuka **Preview View-Only (Figma/Drive)**. Unduh **Master `.ZIP` / Figma / Drive Final** baru terbuka di server saat `progress === 100 && payment_status === 'paid_full'`.
   - **Guard NDA (`NFR-06`):** Jika proyek mengaktifkan NDA, sistem memblokir publikasi ke Portofolio Publik (`T-08`).
   - **Catatan PR Landing Page (`P-01`):** Dibangun bersih & fungsional dulu di Fase 2, lalu diberi slot polesan visual khusus di Fase 7 sesuai catatan mitra.

---

## 3. Review Focus (5 Risiko Kritis & Edge Cases yang Wajib Diuji)

1. **Bypass Kunci Master File `.ZIP`:** Klien yang baru bayar DP 50% mencoba mengakses langsung endpoint download `/api/projects/[id]/download-master` → server **wajib menolak `403 Forbidden`** bila `progress < 100` atau `payment_status !== 'paid_full'`.
2. **Kebocoran Tautan Khusus `/deal/[token]`:** Orang lain mengakses token quotation milik klien lain atau mencoba mengubah nominal DP di payload → token harus *high-entropy* (UUID/nanoid), terikat email terdaftar, dan kalkulasi nominal dilakukan 100% di server.
3. **Bypass Wajib Ganti Password Awal (`D-05`):** Klien yang masih berstatus `must_change_password = true` mencoba langsung membuka `/client/projects` → middleware **wajib mengarahkan paksa** ke `/auth/change-password` sampai password diperbarui.
4. **Duplikasi Auto-Akun saat Pelunasan / Klien Repeat Order:** Admin memverifikasi **Pelunasan 50%** atau **DP proyek ke-2 dari klien yang sama** → sistem **tidak boleh** membuat akun ganda atau mereset password pribadi klien yang sudah aktif; cukup kaitkan proyek baru ke `client_id` yang ada.
5. **Kebocoran Karya NDA ke Publik & Prompt Injection Chatbot AI:** Tim desain mencoba memublikasikan proyek berstatus `nda_enabled = true` ke portofolio publik → ditolak di level server & DB constraint. Chatbot Gemini (`FR-08`) tidak boleh membocorkan data proyek/klien privat dari database.

---

## 4. Struktur Folder Modular (Feature-First — Anti-Monolith)

```text
CAPSTONE/
├── .agents/                         # 15 skills (termasuk security-audit & modular-refactor-guard)
├── AGENTS.md                        # Aturan wajib batas baris, UX, & keamanan
├── docs/plans/                      # Blueprint & rencana implementasi
├── supabase/
│   ├── migrations/                  # SQL schema + RLS policies + triggers
│   └── seed.sql                     # Data demo (Kopi Senja, Bloom, Dapoer Rasa, Nutrify, Solstice)
├── src/
│   ├── app/                         # THIN ROUTE ORCHESTRATORS ONLY (<= 150-200 baris/file)
│   │   ├── (public)/                # P-01..P-08: /, /layanan, /portofolio, /portofolio/[slug], /konsultasi, /artikel, /artikel/[slug], /ai
│   │   ├── (deal)/deal/[token]/     # Page 01B (Terpisah, tanpa navbar publik): D-01, D-02, D-03
│   │   ├── (auth)/                  # D-04 /login, D-05 /ganti-password, D-06 /lupa-password, D-07 /reset-password
│   │   ├── (client)/client/         # Page 02: C-01..C-09 (overview, proyek, proyek/[id], pembayaran, jadwal, profil)
│   │   ├── (admin)/admin/           # Page 03: A-01..A-09 (overview, leads, klien, proyek, pembayaran, jadwal, insentif, pengaturan, akun)
│   │   ├── (studio)/studio/         # Page 04: T-01..T-08 (proyek, proyek/[id], tugas, file, revisi, kalender, insentif, publikasi)
│   │   └── api/                     # Route handlers: /api/ai/chat, /api/pdf/[type]/[id], /api/projects/[id]/download-master, /api/auth/...
│   ├── components/
│   │   ├── ui/                      # Design System primitives (Button, Input, ModalBlur, StatusBadge, Card, Table, Skeleton, EmptyState)
│   │   └── layout/                  # PublicNavbar, PublicFooter, WorkspaceShell, RoleSidebar, MobileDrawer, FloatingAiWidget
│   ├── features/                    # MODUL BISNIS TERISOLASI (components, hooks, services, schemas, types, utils)
│   │   ├── public-site/             # Hero, ServiceBlocks, PortfolioBento, ConsultationForm, ArticleReader
│   │   ├── chatbot/                 # Gemini AI client, system prompt, portfolio recommender, WA escalation
│   │   ├── deal-checkout/           # DealHeader, QuotationPreview, SopNdaConsent, DpUploadForm, ReceiptAutoAccount
│   │   ├── auth/                    # LoginForm, ForceChangePasswordForm, ForgotPasswordEmail, ResetOtpForm, RBAC guards
│   │   ├── client-portal/           # ClientOverview, ProjectTimeline, RevisionPanel, PreviewVsMasterLock, MeetingBooking
│   │   ├── admin-ops/               # LeadPipeline, CreateDealModal, DealLinkReadyModal, VerifyDpModal, VerifyFullPaymentModal, AccountManager
│   │   ├── studio-workspace/        # UrgencyProjectList, PlotPicModal, UploadVersionModal, DirectRevisionInbox, IncentiveCard, ContentPublisher
│   │   └── pdf-documents/           # QuotationPdfTemplate, ReceiptDpPdfTemplate, InvoicePaidPdfTemplate
│   └── lib/                         # Shared infra: supabase/{client,server,admin,middleware}, gemini, whatsapp, formatters, env
└── tests/
    ├── unit/                        # Vitest: pricing, incentive engine, RBAC guards, NDA lock, master-file lock
    └── e2e/                         # Playwright: 6 skenario end-to-end (Publik -> Deal -> Auto-Akun -> Studio -> Lunas)
```

---

## 5. Skema Basis Data (PostgreSQL / Supabase — Selaras ERD Bab IV + Fitur ACC v7.0)

```mermaid
erDiagram
    PROFILES ||--o{ LEADS : "handled_by (admin)"
    PROFILES ||--o{ PROJECTS : "client_id / pic_id"
    SERVICES ||--o{ QUOTATIONS : "service_id"
    LEADS ||--o| QUOTATIONS : "lead_id"
    QUOTATIONS ||--o| PROJECTS : "quotation_id"
    PROJECTS ||--o{ PAYMENTS : "project_id"
    PROJECTS ||--o{ PROJECT_MILESTONES : "project_id"
    PROJECTS ||--o{ PROJECT_FILES : "project_id"
    PROJECTS ||--o{ REVISIONS : "project_id"
    PROJECTS ||--o{ MEETING_SCHEDULES : "project_id"
    PROJECTS ||--o{ INCENTIVES : "project_id"
    PROJECTS ||--o| PORTFOLIOS : "source_project_id"
    PROFILES ||--o{ AUDIT_LOGS : "actor_id"
```

Tabel inti (semua dilindungi **Row Level Security / RLS**):
1. **`profiles`** *(ekstensi `auth.users`)*: `id`, `full_name`, `email`, `phone_wa`, `company_name`, `role` (`client | admin | designer | creative_director`), `must_change_password` (`boolean`), `is_active`, `created_at`.
2. **`services`**: `id`, `slug`, `name` (*Visual Brand Identity, Graphic Design, 2D Animation, dll.*), `summary`, `deliverables[]`, `base_price`, `estimated_days`, `is_active`.
3. **`leads`**: `id`, `code` (`LD-043`), `pic_name`, `brand_name`, `email`, `phone_wa`, `service_id`, `target_duration`, `budget_range`, `brief_summary`, `source` (`web_form | whatsapp | ai_escalation`), `status` (`baru | follow_up | deal | batal`), `handled_by`.
4. **`quotations`**: `id`, `code` (`QT-2026-041`), `deal_token` *(unique unguessable token untuk `/deal/[token]`)*, `lead_id`, `client_email`, `client_name`, `brand_name`, `client_wa`, `service_id`, `scope_brief`, `total_amount`, `dp_amount`, `sop_accepted_at`, `nda_enabled` (`boolean`), `status` (`draft | sent | sop_accepted | dp_submitted | verified | expired`), `expires_at`.
5. **`projects`**: `id`, `code` (`PRJ-KS-02`), `quotation_id`, `client_id`, `pic_designer_id`, `support_designer_ids[]`, `title`, `brief_final`, `deadline_at`, `progress_pct` (`0..100`), `status` (`menunggu_dp | berjalan | menunggu_review | revisi | selesai`), `payment_status` (`unpaid | dp_verified | full_submitted | paid_full`), `nda_enabled`, `master_zip_path`, `figma_master_url`, `drive_final_url`.
6. **`payments`**: `id`, `code` (`TRX-091`), `project_id`, `quotation_id`, `term_type` (`dp | cicilan | pelunasan`), `method` (`transfer | qris | tunai_onsite`), `source` (`deal_link_01b | client_portal | admin_onsite`), `amount`, `proof_storage_path`, `status` (`pending | verified | rejected`), `verified_by`, `verified_at`, `receipt_number`.
7. **`project_milestones`** & **`project_files`**: milestone 5 tahap + riwayat versi desain (`Draft v1`, `Draft v2`, dst.) dengan `preview_figma_url`, `preview_drive_url`, `thumbnail_url`, `is_master`.
8. **`revisions`**: `id`, `project_id`, `file_version_id`, `client_id`, `notes`, `attachment_url`, `status` (`menunggu | dikerjakan | selesai`), `designer_reply`, `resolved_by`.
9. **`meeting_schedules`**: `id`, `project_id`, `client_id`, `title`, `category` (`konsultasi | review_desain | final_handover`), `scheduled_at` (WIB), `meet_url`, `status` (`menunggu | dikonfirmasi | selesai`), `reminder_h1_sent`.
10. **`incentives`**: `id`, `project_id`, `designer_id`, `project_value`, `percentage`, `bonus_amount`, `status` (`menunggu_lunas | siap_cair | dicairkan`), `paid_at`.
11. **`portfolios`**, **`articles`**, **`chatbot_sessions`**, & **`audit_logs`**: publikasi karya SEO (dengan **DB check constraint / trigger Guard NDA**), artikel edukasi SEO, riwayat chat Gemini AI, serta log aktivitas real-time (`FR-10`).

---

## 6. Rencana Pengerjaan Bertahap (7 Fase Modular & Terverifikasi)

Setiap fase menghasilkan modul yang **bisa langsung dijalankan & diuji**, diakhiri audit `check-file-sizes.sh src` (0 FAIL) dan commit bersih:

### Fase 1 — Foundation, Design System & Database Schema
- Inisialisasi **Next.js (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui + Lucide + Vitest + Playwright** di `/Users/andisaputra/Documents/KULIAH/Semester 3/CAPSTONE`.
- Konfigurasi **Design Tokens resmi Efika** (`globals.css` + font `Rethink Sans` + semantic colors Coral/Blue/Orange/Linen/Raisin) dan komponen primitif UI (`Button`, `Input`, `StatusBadge`, `ModalBlur`, `Skeleton`, `EmptyState`, `RoleSidebar`, `MobileDrawer`).
- Buat migrasi SQL lengkap (`supabase/migrations/001_initial_schema.sql`, `002_rls_policies.sql`) + `supabase/seed.sql` (data contoh realistis dari Figma v7.0).
- Tambah script `"check:modularity": "bash .agents/skills/modular-refactor-guard/scripts/check-file-sizes.sh src"` di `package.json`.
- **Verifikasi:** `npm run build` + `npm run check:modularity` + unit test formatter/env lulus.

### Fase 2 — Website Publik SEO, Form Brief & Efika AI Chatbot (`Page 01: P-01..P-08`)
- Bangun seluruh halaman publik bebas login (`NFR-02`):
  - `P-01` Beranda Publik (versi bersih & fungsional; siap dipoles lagi di Fase 7 sesuai PR mitra), `P-02` Katalog Layanan (`ERD #2`), `P-03` Katalog Portofolio SEO Multi-Filter (`IV.3.1`), `P-04` Detail Studi Kasus, `P-05` Form Konsultasi Mandiri + **`ModalPengajuanTerkirim`** + tombol **WA Pre-filled otomatis** (`?text=...`), `P-06` & `P-07` Artikel Edukasi SEO.
  - `P-08` **Efika AI Assistant 24/7** + Floating Widget (`/api/ai/chat` dengan **Google Gemini API**, rekomendasi kartu portofolio dari DB, & eskalasi WA Admin).
- **Verifikasi:** Metadata SEO valid, form `P-05` menyimpan `leads` ke DB, pesan WA pre-filled benar, AI chat merespons tanpa membocorkan data privat, `check:modularity` 0 FAIL.

### Fase 3 — Tautan Khusus SOP/DP (`Page 01B`) & Sistem Auth RBAC (`D-01..D-07`)
- Bangun halaman terpisah `/deal/[token]` (`D-01` Quotation PDF + SOP + Opsi NDA, `D-02` Bayar DP 50% Transfer/QRIS/Tunai Onsite + Upload Bukti, `D-03` DP Terverifikasi + Kuitansi PDF + kotak Akun Portal Otomatis).
- Bangun **PDF Engine** (`/api/pdf/quotation/[id]`, `/api/pdf/receipt/[id]`, `/api/pdf/invoice/[id]`).
- Bangun 4 layar Auth (`D-04` Login RBAC, `D-05` **Wajib Ganti Password Awal**, `D-06` Lupa Password via Email Supabase Auth + Cadangan WA Admin, `D-07` Verifikasi OTP/Reset Password) + Next.js Middleware penjaga RBAC & `must_change_password`.
- **Verifikasi:** Unit test + integration test middleware RBAC & `must_change_password` + audit Cloudflare `security-audit` (diff review auth & deal token).

### Fase 4 — Portal Admin Operasional (`Page 03: A-01..A-09`)
- Bangun 9 halaman Admin dengan identitas **Executive Operations (Sidebar `#202020`, Aksen Electric Blue `#0056F3`)**:
  - `A-01` Ringkasan Operasional & Pipeline Konversi, `A-02` Lead & Permintaan Layanan + `ModalInputProyekAkun` → **`ModalLinkPenawaranSiap`** (WA pre-filled kirim link `01B`), `A-03` Manajemen Klien, `A-04` Manajemen Proyek & Delivery, `A-05` Penawaran & Verifikasi Pembayaran (pisahkan tegas **`Verifikasi DP & Auto-Buat Akun`** vs **`Verifikasi Lunas & Buka Master .ZIP`** tanpa buat akun ulang!), `A-06` Jadwal Meeting & Aktivitas, `A-07` Katalog Tarif & Kalkulasi Insentif Tim, `A-08` Pengaturan Studio/Rekening/SOP/NDA, dan **`A-09` Kelola Akun & Bantuan Reset Password** (`ModalResetPasswordAdmin`).
- **Verifikasi:** Transaksi verifikasi DP otomatis membuat akun klien (khusus klien baru) + kuitansi + meneruskan brief ke Tim Desain; verifikasi Pelunasan membuka kunci `.ZIP` + memicu *Incentive Engine* (`FR-10`).

### Fase 5 — Portal Tim Desain Studio (`Page 04: T-01..T-08`)
- Bangun 8 halaman Tim Desain dengan identitas **Creative Studio (Sidebar `#161618`, Aksen Princeton Orange `#FF8528`)**:
  - `T-01` Proyek Studio Akses Bersama (layout 4 kolom seimbang, urut urgensi deadline terdekat), `T-02` Detail Brief Otomatis & **`ModalPlottingPIC`** (khusus `creative_director`), `T-03` Tugas Saya, `T-04` File & Versi Figma/Drive + **`ModalUploadVersi`**, `T-05` Pusat Revisi Langsung dari Klien, `T-06` Kalender Deadline & Beban Tim, `T-07` Transparansi Insentif Rupiah, `T-08` Publikasi Portofolio & Artikel SEO dengan **Guard NDA Otomatis**.
- **Verifikasi:** Plotting PIC terkunci hanya untuk Creative Director; proyek ber-NDA ditolak saat dicoba publikasikan ke Portofolio; upload versi langsung tampil di Portal Klien.

### Fase 6 — Portal Klien Self-Service (`Page 02: C-01..C-09`)
- Bangun 9 halaman Portal Klien dengan identitas **Warm Editorial Concierge (Sidebar Linen `#FAF5F2`, Aksen Coral `#FF4632`)**:
  - `C-01` Overview 4 KPI & Spotlight Proyek Aktif, `C-02` Daftar Proyek + Filter Status, `C-03` Detail Proyek & 5 Milestone, `C-04` File & Pengajuan Revisi Langsung ke Tim Desain (**Mode Tinjau Detail View-Only Figma/Drive** + indikator Master `.ZIP` Terkunci + `ModalAjukanRevisi`), `C-05` Termin Pembayaran DP 50% (Master File `.ZIP` Terkunci + `ModalFileTerkunci` + Upload Bukti Pelunasan), `C-06` Lunas 100% (Invoice Lunas PDF + **Master `.ZIP` / Figma / Drive Terbuka via Signed URL**), `C-07` Jadwal WIB + Booking Meeting (`ModalBookingMeeting`) + Audit Trail, `C-08` Profil & Persetujuan NDA, `C-09` Empty State Klien Baru.
- **Verifikasi:** Uji tegas *master-file lock* (`403` saat belum lunas, `200` signed URL saat `100%` + `paid_full`), revisi langsung masuk `T-05`, dan tampilan responsif mobile 390px.

### Fase 7 — Polishing Landing Page (`P-01`), E2E Testing, Security Audit & Deployment
- **Polishing PR Mitra (`P-01` Landing Page):** Audit & tingkatkan daya tarik visual `P-01` menggunakan `anti-slop-design` + `ui-ux-pro-max` + referensi WOBL/Keitoto/Hatypo/Kretya.
- **Automated Testing & Modularity Gate:**
  - Playwright E2E menguji 6 alur penuh (Publik → Form `P-05` → Admin buat deal → Klien `01B` bayar DP → Auto-Akun & Ganti Password `D-05` → Studio kerjakan & revisi → Lunas & Buka Master `.ZIP`).
  - Jalankan `npm run check:modularity` (pastikan **0 file > 300 baris**).
- **Cloudflare `security-audit` Full Pass:** Jalankan audit keamanan pada seluruh codebase (auth, RLS, signed URL, upload, AI endpoint, PDF generator) dan perbaiki seluruh temuan *Confirmed*.
- **Deploy & Handoff (`NFR-09`):** Push rapi ke `https://github.com/andimuharifdarma-ontime/EFIKACREATIF.git`, deploy ke **Vercel + Supabase**, dan siapkan panduan serah terima + skenario *User Testing* untuk Efika Creative.

---

## 7. Keputusan yang Perlu Kamu Konfirmasi Sebelum Mulai Fase 1

1. **Konfirmasi Tech Stack:** Apakah stack **Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Supabase (PostgreSQL/Auth/Storage) + Gemini API + Vercel** sudah 100% cocok untuk proyek Capstone ini?
2. **Kredensial Supabase & Gemini:** Untuk Fase 1–2 kita bisa mulai dengan lokal/mock `.env.example` dulu, atau kamu sudah punya project **Supabase** & **Gemini API Key** yang mau langsung dihubungkan?
3. **Metode Eksekusi (`writing-plans`):** Setelah kamu menyetujui plan ini, mana pendekatan eksekusi yang kamu pilih?
   - **Native (Direkomendasikan)** — Saya kerjakan bertahap per fase langsung di sesi ini (cepat, konsisten antar-interface, lalu review & audit keamanan di tiap fase kritis).
   - **Subagent-driven** — Setiap fase dikerjakan subagent baru dengan reviewer terpisah.
