---
description: Efika Kreatif workspace rules enforcing modular code limits (no 1000-line pages), dual-audience UX quality, and security hygiene.
---

# Efika Kreatif — Engineering, UX & Modular Code Guardrails

Aturan ini **selalu aktif** di seluruh proyek Efika Kreatif untuk memastikan kode tetap rapi, modular, aman, dan ramah pengguna (baik bagi **pengguna eksternal/klien** maupun **tim internal Efika Kreatif**).

## 1. Anti-Monolith & Batas Baris Kode (Wajib Dipatuhi)

Dilarang keras menumpuk logika, state, API call, dan UI dalam satu file halaman hingga ratusan apalagi 1.000+ baris.

| Jenis File | Target Ideal | Batas Maksimal (Hard Cap) | Tindakan Jika Melewati Batas |
| :--- | :---: | :---: | :--- |
| Page / Route Entry (`page.tsx`, `*Page.tsx`, `*View.vue`) | ≤ 120 baris | **200 baris** | Jadikan *thin orchestrator*; pindahkan section UI ke `components/` dan state ke `hooks/` |
| UI / Feature Component | ≤ 180 baris | **300 baris** | Pecah menjadi sub-komponen dengan tanggung jawab tunggal (*composition patterns*) |
| Custom Hook / Store / Controller | ≤ 120 baris | **200 baris** | Pisahkan query/mutasi data dari state UI dan helper murni |
| Service / API / Repository / Utils | ≤ 150 baris | **250 baris** | Pecah per domain atau sub-resource (mis. `orders.service.ts`, `invoices.service.ts`) |
| Schema / Types / Constants | ≤ 150 baris | **250 baris** | Pisahkan per entitas domain (`types/project.ts`, `types/client.ts`) |

### Aturan Pemecahan Kode
1. **Satu File, Satu Tanggung Jawab (SRP)**: Jangan gabungkan komponen form, tabel, modal, dan fetch API di dalam satu file halaman.
2. **Feature-First Folder Structure**:
   ```text
   src/
   ├── app/ atau pages/          # Thin route entry only (≤ 200 baris)
   ├── features/<domain>/        # Modul per fitur bisnis (mis. projects, portfolio, orders, auth)
   │   ├── components/           # Sub-komponen UI spesifik fitur
   │   ├── hooks/                # State & data fetching spesifik fitur
   │   ├── services/             # API calls / server actions / repository
   │   ├── schemas/              # Validasi input (Zod / schema validator)
   │   ├── types/                # Tipe data domain
   │   └── utils/                # Fungsi murni (formatter, mapper, kalkulasi)
   ├── components/ui/            # Design system primitives reusable (Button, Input, Modal, Table)
   └── lib/                      # Shared config (auth, db, http client, logger)
   ```
3. **Audit Otomatis Sebelum Selesai**: Sebelum menandai fitur selesai, jalankan:
   ```bash
   bash .agents/skills/modular-refactor-guard/scripts/check-file-sizes.sh src
   ```
   Jika ada file yang melampaui hard cap (300 baris), wajib di-refactor menggunakan skill `modular-refactor-guard` & `composition-patterns`.

## 2. Standar UX Ramah Pengguna (Eksternal & Internal)

Gunakan skill `ui-ux-pro-max`, `design-system`, `web-design-guidelines`, `frontend-design`, dan `anti-slop-design`.

### A. Pengguna Eksternal (Klien / Pengunjung / Calon Pelanggan)
- **Zero-Friction Navigation**: Maksimal 3 klik untuk mencapai aksi utama (lihat portofolio, ajukan proyek/layanan, cek progres proyek).
- **Bahasa Manusiawi & Jelas**: Gunakan microcopy yang hangat, jelas, tanpa jargon teknis; pesan error harus menjelaskan cara memperbaiki.
- **Mobile-First & Responsif**: Semua halaman publik dan portal klien wajib nyaman di layar HP (target sentuh ≥ 44×44 px, form mudah diisi).
- **Feedback Instan**: Selalu tampilkan *skeleton/loading state*, *empty state* yang membantu, dan konfirmasi jelas setelah aksi berhasil.

### B. Tim Internal Efika Kreatif (Admin / PM / Tim Kreatif)
- **Workflow Efisien**: Pencarian cepat, filter status yang jelas, badge status konsisten dengan warna semantik, dan ringkasan metrik yang mudah dipindai (*scannable*).
- **Role-Based Clarity**: Tampilkan hanya menu & aksi yang relevan dengan peran pengguna (RBAC) agar dashboard tidak membingungkan.
- **Guardrail Aksi Berisiko**: Wajib ada dialog konfirmasi untuk aksi destruktif (hapus data, batalkan proyek, ubah status final).

### C. Aksesibilitas & Kualitas Visual
- Kontras teks memenuhi WCAG AA (≥ 4.5:1 untuk teks normal).
- Semua tombol/input dapat diakses keyboard dengan *focus ring* jelas dan label semantik (`<label>`, `aria-*`).
- Gunakan design token terpusat — hindari hardcoded warna/spacing acak di berbagai file.

## 3. Referensi Desain Resmi (Single Source of Truth)

Sebelum mengimplementasikan halaman atau komponen UI apa pun, wajib mengacu langsung ke desain **v7.0 yang sudah di-ACC mitra**:
- **Figma File:** `https://www.figma.com/design/sgdT05T5jcxNTThXyTSOVU/EFIKA-CREATIF` (`fileKey: sgdT05T5jcxNTThXyTSOVU`)
  - `00 — Customer Journey & Design System` (`236:2`)
  - `01 — Website Publik & Alur Order` (`211:3`)
  - `01B — Tautan Khusus SOP & Pembayaran` (`301:2`)
  - `02 — Portal Klien (Customer)` (`211:4`)
  - `03 — Portal Admin (Operasional)` (`211:5`)
  - `04 — Portal Tim Desain (Studio)` (`211:6`)
- **Konteks Percakapan & Brand Identity:** `conversation://a617740e-11d1-4f06-9e58-9deccb879e1b` (*Installing Anti Slop Design Skill*) — font wajib `Rethink Sans`, ikon `Lucide`, aksen peran Coral (`#FF4632`) Publik & Klien · Electric Blue (`#0056F3`) Admin · Princeton Orange (`#FF8528`) Tim Desain, serta seluruh modal ber-backdrop blur.
- **Catatan PR:** Tampilan Landing Page (`P-01`) akan mendapat sesi polish visual tambahan di fase akhir sesuai masukan mitra.

## 4. Keamanan & Kualitas Delivery

- **Security by Design**: Selalu validasi input di server, terapkan otorisasi RBAC di setiap endpoint/server action, sanitasi upload file, dan jangan pernah membocorkan kredensial di client bundle.
- **Security Audit**: Gunakan skill `security-audit` (Cloudflare) untuk review diff/PR pada fitur sensitif (auth, pembayaran, upload, hak akses) dan audit penuh sebelum rilis.
- **Verification**: Gunakan skill `verification-before-completion` dan `webapp-testing` untuk memastikan build, typecheck, dan alur utama bebas error.
