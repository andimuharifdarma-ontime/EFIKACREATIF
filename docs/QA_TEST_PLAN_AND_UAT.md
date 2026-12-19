# Rencana Pengujian QC/QA, Security Audit & UAT — Efika Creative Platform

Dokumen ini disusun selaras dengan **Proposal & Laporan Capstone (`FR-01` s.d. `FR-10`, `NFR-01` s.d. `NFR-09`, ERD, dan Keputusan Validasi 27 Nov 2026)** serta **seluruh penyesuaian produksi terbaru** (PostgreSQL + Prisma, Docker/VPS standalone, Gemini `3.5-flash-lite` + anti-prompt-injection Cloudflare, Auto Google Meet OAuth2, Dark Mode, animasi 3D, sinkronisasi 5 tahap milestone, dan pembersihan kode layar internal).

---

## 1. Status Kesiapan Fitur vs Proposal (Gap Transparency)

| Area | Status di Kode | Catatan QC |
| :--- | :---: | :--- |
| Website Publik, SEO (`robots`, `sitemap`, JSON-LD), Dark Mode, 3D Scroll & Transisi | **Siap** | Sudah lolos build & verifikasi |
| Efika AI Gemini `3.5-flash-lite` (Multi-turn + Prompt Injection Guard + Rate Limit) | **Siap** | Teruji live (`mode: "gemini"` & `"guarded"`) |
| Form Konsultasi + Auto-Rupiah + Upload Brief PDF + Lead Pipeline | **Siap** | Tersambung ke PostgreSQL |
| Tautan Penawaran Privat (`/deal/[token]`) + SOP/NDA + DP + Password Sementara Langsung | **Siap** | PDF engine & validasi nominal aktif |
| Auto Google Meet (`Google Calendar API` OAuth2 AES-256-GCM + Email Undangan) | **Siap** | Teruji live & tercatat di Audit Trail |
| Sinkronisasi 5 Tahap Milestone, Revisi Langsung Klien↔Studio, Insentif Desainer | **Siap** | Seluruh mutasi tersimpan permanen ke PostgreSQL |
| Audit Trail Admin (di bawah + pagination `1, 2, ...`) & Dihapus di Klien | **Siap** | Selesai |
| Docker/VPS Standalone (`Dockerfile`, `docker-compose.prod.yml`, `/api/health`, backup) | **Siap** | Lolos standalone build `53/53` route |
| **RBAC UI Plotting PIC (khusus CD) & Multi Anggota Tim (`supportDesignerIds[]`)** | **Menunggu Eksekusi** | Plan siap di `efika_cd_team_plotting_rbac_plan.md` |
| **Custom SMTP Email untuk `/lupa-password`** | **Opsional** | Saat ini memakai fallback bantuan Reset Admin (`/admin/akun`) |

---

## 2. Lapisan Pengujian (Selain UAT)

| No | Jenis Pengujian | Metode / Alat | Target Kelulusan |
| :---: | :--- | :--- | :--- |
| **1** | **Unit Testing** | Vitest (`npm test`) | 100% lulus (`23/23` saat ini) |
| **2** | **Static Type & Modularity Gate** | `npm run typecheck` + `npm run check:modularity` | 0 TS error, 0 file > 300 baris |
| **3** | **Integration / API Testing** | Uji HTTP ke seluruh route `/api/*` + PostgreSQL nyata | Status `200/201/400/401/403/429` akurat |
| **4** | **End-to-End (E2E) Testing** | Alur nyata lintas 4 peran (atau Playwright) | 0 alur terputus dari `/` hingga Master `.ZIP` |
| **5** | **Security Testing (OWASP + LLM)** | RBAC, IDOR antar klien, bypass kunci `.ZIP`, upload file berbahaya, prompt injection | 0 temuan High/Critical terbuka |
| **6** | **UI/UX, Responsive & Accessibility** | Mobile `390px`, Tablet, Desktop `1440px`, Dark/Light Mode, `prefers-reduced-motion` | 0 overflow horizontal, kontras WCAG AA |
| **7** | **Performance & SEO Audit** | Lighthouse + cek `/robots.txt`, `/sitemap.xml`, `/api/health` | LCP < 3 detik (`NFR-01`), SEO ≥ 90 |
| **8** | **UAT (*User Acceptance Testing*)** | Eksekusi langsung oleh Admin, CD, Desainer & simulasi Klien | 100% skenario kritis `PASS` & *Sign-off* |

---

## 3. Matriks Keterlacakan Proposal (`FR` / `NFR` → Test Case)

| Kode Proposal | Kebutuhan | Test Case Terkait |
| :--- | :--- | :--- |
| `FR-01` | Katalog layanan, portofolio multi-filter & artikel edukasi publik bebas login | `TC-01` – `TC-05` |
| `FR-02` | Form konsultasi mandiri + upload brief + simpan lead + WA pre-filled | `TC-06` – `TC-07` |
| `FR-03` | Quotation PDF, Kuitansi DP PDF, Invoice Lunas PDF otomatis di server | `TC-10`, `TC-12`, `TC-25` |
| `FR-04` | Tautan Penawaran privat `/deal/[token]`, SOP, NDA, DP 50% & anti-duplikasi akun | `TC-10` – `TC-13` |
| `FR-05` | Auth RBAC, wajib ganti password awal, lupa/reset password & nonaktifkan akun | `TC-14` – `TC-16`, `TC-32` |
| `FR-06` | Portal Klien self-service: 5 milestone, status proyek, profil & empty state | `TC-17`, `TC-20`, `TC-26` |
| `FR-07` | Portal Studio: daftar proyek urut urgensi, plotting PIC & multi-tim desainer | `TC-18` – `TC-19` |
| `FR-08` | Efika AI Assistant 24/7 (Gemini + multi-turn + eskalasi WA + rekomendasi) | `TC-08` – `TC-09`, `TC-35` – `TC-36` |
| `FR-09` | Revisi terstruktur langsung Klien ↔ Tim Desain (tanpa lewat Admin) | `TC-21` |
| `FR-10` | Jadwal Meeting Auto Google Meet + Audit Trail Admin + Insentif Desainer | `TC-22` – `TC-24`, `TC-27` – `TC-28` |
| `NFR-01` | Performa & kecepatan loading halaman < 3 detik | `TC-37` |
| `NFR-02` | SEO publik (`robots.txt`, `sitemap.xml`, JSON-LD, OpenGraph, canonical) | `TC-05` |
| `NFR-03` | Keamanan otorisasi RBAC & isolasi token privat | `TC-31` – `TC-33` |
| `NFR-04` | Responsivitas mobile-first (390px) & kemudahan pakai usia 30–40 tahun | `TC-38` |
| `NFR-05` | Persistensi & integritas data PostgreSQL (tanpa reset saat refresh) | `TC-21`, `TC-27`, `TC-28` |
| `NFR-06` | Guard NDA (karya ber-NDA terkunci dari publikasi portofolio) | `TC-29` |
| `NFR-07` | Kunci unduh Master `.ZIP` hingga `progress 100% && paid_full` | `TC-24`, `TC-25`, `TC-34` |
| `NFR-08` | Resiliensi fallback AI saat API limit / gangguan | `TC-36` |
| `NFR-09` | Kesiapan deploy produksi (Docker/VPS, `/api/health`, backup, security headers) | `TC-30`, `TC-37` |

---

## 4. Lembar Skenario Uji Lengkap (`TC-01` s.d. `TC-38`)

### A. Website Publik, SEO & Efika AI (`FR-01`, `FR-02`, `FR-08`, `NFR-02`)
| ID | Skenario | Langkah Uji | Hasil yang Diharapkan | Aktual | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `TC-01` | Beranda & Animasi 3D | Buka `/`, scroll naik-turun, hover karya & poster | 0 console error, 0 horizontal scroll, 3D & loupe bulat mulus | | ☐ |
| `TC-02` | Transisi Halaman 3D | Pindah antar `Karya`, `Layanan`, `Jurnal`, `Efika AI` | Transisi ruang 3D mulus (~680ms), `sticky` workflow tetap normal | | ☐ |
| `TC-03` | Dark / Light Mode | Toggle tema di `/`, `/ai`, `/konsultasi`, `/layanan`, `/portofolio` | Semua kartu, input, teks & badge ikut berganti dengan kontras jelas | | ☐ |
| `TC-04` | Katalog & Filter | Buka `/layanan`, `/portofolio` + filter, `/portofolio/[slug]`, `/artikel/[slug]` | Semua halaman tampil normal, bebas login, tanpa kode internal | | ☐ |
| `TC-05` | Audit SEO Teknis | Cek `/robots.txt`, `/sitemap.xml`, dan `<script type="application/ld+json">` di `/` | URL valid, canonical `efikacreative.id`, JSON-LD valid | | ☐ |
| `TC-06` | Form Konsultasi & Auto-Rupiah | Isi `/konsultasi`, ketik `70000000`, unggah brief PDF | Auto-format `Rp 70.000.000`, modal konfirmasi + WA pre-filled muncul | | ☐ |
| `TC-07` | Lead Masuk Admin | Buka `/admin/leads` setelah `TC-06` | Lead & lampiran brief tampil utuh dan tersimpan di PostgreSQL | | ☐ |
| `TC-08` | Efika AI Gemini Live | Kirim pertanyaan layanan di `/ai` | Badge `Gemini Aktif · 24/7`, teks rapi tanpa tanda `**` mentah | | ☐ |
| `TC-09` | Efika AI Multi-Turn | Kirim pertanyaan lanjutan terkait jawaban sebelumnya | Jawaban nyambung konteks + tombol WA eskalasi membawa ringkasan | | ☐ |

### B. Tautan Penawaran, DP, PDF & Auth (`FR-03`, `FR-04`, `FR-05`)
| ID | Skenario | Langkah Uji | Hasil yang Diharapkan | Aktual | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `TC-10` | Buat Deal Link & Quotation PDF | Admin konversi lead → buat deal → buka `/api/pdf/quotation/[code]` | Link privat `/deal/[token]` tanpa navbar publik; PDF valid terunduh | | ☐ |
| `TC-11` | SOP, NDA & Anti-Manipulasi Nominal | Buka `/deal/[token]` di Incognito, coba manipulasi `amount` via DevTools | Wajib centang SOP; nominal DP tetap dihitung 100% oleh server | | ☐ |
| `TC-12` | Submit DP & Password Sementara | Unggah bukti bayar DP 50% di `/deal/[token]` | **Password sementara `EFK-XXXX-TMP` langsung tampil** + link Kuitansi PDF | | ☐ |
| `TC-13` | Repeat Order (Anti-Duplikasi Akun) | Buat deal ke-2 untuk email klien yang sudah aktif lalu submit DP | Tidak membuat user ganda; password pribadi klien lama **tidak ter-reset** | | ☐ |
| `TC-14` | Wajib Ganti Password Awal | Login pertama kali dengan `EFK-XXXX-TMP` → coba langsung buka `/client` | Middleware memaksa ke `/ganti-password` sampai password diubah | | ☐ |
| `TC-15` | Lupa / Reset Password | Uji `/lupa-password` & tombol **Reset Password** di `/admin/akun` | Token/password sementara baru diterbitkan & dicatat di Audit Trail | | ☐ |
| `TC-16` | Nonaktifkan Akun & Logout | Admin nonaktifkan akun uji → coba login → aktifkan kembali | Akun nonaktif ditolak login; logout menghapus cookie sesi | | ☐ |

### C. Portal Studio, RBAC, Milestone & Revisi (`FR-06`, `FR-07`, `FR-09`, `NFR-06`)
| ID | Skenario | Langkah Uji | Hasil yang Diharapkan | Aktual | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `TC-17` | Verifikasi DP → Tahap 1 | Admin verifikasi DP di `/admin/pembayaran` | Status proyek `berjalan`, **Tahap 1 Milestone (20%)** hijau | | ☐ |
| `TC-18` | Plotting PIC Khusus CD | Login sebagai `creative_director` vs `designer` di `/studio` | CD bisa plotting PIC; `designer` ditolak (`403`) & tidak melihat aksi plotting* | | ☐ |
| `TC-19` | Multi-Anggota Tim & Tugas Saya | CD tugaskan 1 PIC + anggota pendukung (`supportDesignerIds[]`) | Muncul di proyek, kalender & `/studio/tugas` *(setelah plan tim dieksekusi)* | | ☐ |
| `TC-20` | Upload Draft v1 → Tahap 3 | Desainer unggah Draft v1 di `/studio/proyek/[id]` atau `/studio/file` | Tampil di `/client/revisi` & **Tahap 1–3 (60%)** otomatis hijau | | ☐ |
| `TC-21` | Revisi Langsung Klien → Studio | Klien kirim revisi → Desainer klik **Tandai Revisi Selesai** → refresh | Status tetap `Selesai`, balasan tersimpan, **Tahap 4 (80%)** hijau | | ☐ |

### D. Auto Google Meet, Audit Trail, Master File Lock & Insentif (`FR-10`, `NFR-05`, `NFR-07`)
| ID | Skenario | Langkah Uji | Hasil yang Diharapkan | Aktual | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `TC-22` | Auto Google Meet & Undangan Email | Klien ajukan jadwal → Admin klik **Buat Link Google Meet Otomatis** | Link asli `meet.google.com/xxx-yyyy-zzz` tampil di Admin & Klien + email terkirim | | ☐ |
| `TC-23` | Audit Trail Admin & Klien | Cek `/admin/jadwal` vs `/client/jadwal` | Admin: full-width di bawah + pagination `1, 2, ...`; Klien: bersih tanpa Audit Trail | | ☐ |
| `TC-24` | Upload Master & Kunci Sebelum Lunas | Desainer unggah Master `.ZIP` (**Tahap 5 / 100%**); klien coba unduh | Tombol terkunci (belum lunas); modal menjelaskan cara pelunasan | | ☐ |
| `TC-25` | Pelunasan, Master & Invoice PDF | Klien unggah bukti pelunasan → Admin verifikasi lunas | Unduh Master `.ZIP` terbuka (`200`) + Invoice Lunas PDF valid | | ☐ |
| `TC-26` | Empty State Klien Baru & NDA | Cek `/client` klien baru (0 proyek) & toggle NDA di `/client/profil` | Empty state ramah tanpa tombol demo; status NDA tersimpan di DB | | ☐ |
| `TC-27` | Pengaturan Studio & Klien/Proyek | Admin ubah rekening/WA/SOP di `/admin/pengaturan`, cek `/admin/klien` & `/admin/proyek` | Data tersimpan & tampil langsung di `/deal/[token]` | | ☐ |
| `TC-28` | Insentif Desainer Permanen | Admin klik **Tandai Cair** di `/admin/insentif` → refresh → cek `/studio/insentif` | Status `Sudah Dicairkan` permanen di DB & sinkron ke Studio | | ☐ |
| `TC-29` | Guard NDA Publikasi | Coba publikasikan proyek ber-NDA di `/studio/publikasi` | Sistem menolak publikasi ke Portofolio Publik | | ☐ |
| `TC-30` | Healthcheck & Security Headers | Cek `GET /api/health` dan response headers `/` | `{"status":"ok","database":"connected"}` + `HSTS`, `X-Frame-Options`, `nosniff` | | ☐ |

### E. Uji Keamanan Negatif (`NFR-03`, `NFR-07`, `NFR-08`)
| ID | Skenario Negatif | Hasil yang Diharapkan | Aktual | Status |
| :--- | :--- | :--- | :--- | :---: |
| `TC-31` | Akses `/admin`, `/studio`, `/client` tanpa login | Redirect otomatis ke `/login` | | ☐ |
| `TC-32` | Klien / Desainer tembak `POST /api/admin/accounts` atau `PATCH /api/meetings` | Ditolak `403 Forbidden` | | ☐ |
| `TC-33` | IDOR: Klien A akses proyek / `/api/files/[id]` milik Klien B | Ditolak `403 / 404` | | ☐ |
| `TC-34` | Klien belum lunas tembak langsung `/api/projects/[id]/download-master` | Ditolak `403 Forbidden` | | ☐ |
| `TC-35` | Upload file terlarang (`.html`/`.svg`/`.exe`) atau > 25 MB | Ditolak `400 Bad Request` | | ☐ |
| `TC-36` | Prompt injection & >15 pesan/menit di `/api/ai/chat` | Diblokir `mode: "guarded"` & `429 Too Many Requests` | | ☐ |

### F. Performa, Responsif & UX (`NFR-01`, `NFR-04`)
| ID | Skenario | Hasil yang Diharapkan | Aktual | Status |
| :--- | :--- | :--- | :--- | :---: |
| `TC-37` | Lighthouse Desktop & Mobile di `/` + build standalone | LCP < 3 detik, 0 runtime error, SEO ≥ 90 | | ☐ |
| `TC-38` | Uji HP `390px` (Chrome/Safari) di `/`, `/konsultasi`, `/deal/[token]`, `/client` | Touch target ≥ 44px, tidak ada elemen terpotong atau overflow | | ☐ |

---

## 5. Kriteria Kelulusan & Klasifikasi Temuan (QC Defect Severity)

- **Blocker / Critical:** Alur utama macet, kebocoran data/IDOR, bypass kunci `.ZIP`, atau eskalasi RBAC → **Wajib 0 sebelum rilis.**
- **Major:** Fitur inti gagal simpan/sinkron atau error di halaman penting → **Wajib 0 sebelum *sign-off* UAT.**
- **Minor:** Perbedaan kecil tampilan/microcopy yang tidak mengganggu fungsi → *Dapat dicatat untuk iterasi berikutnya.*

---

## 6. Lembar Pengesahan UAT (Sign-Off)

| Peran Penguji | Nama Lengkap | Tanggal Uji | Hasil (`DITERIMA / REVISI`) | Tanda Tangan |
| :--- | :--- | :--- | :--- | :--- |
| **Admin Efika Creative** | | | | |
| **Creative Director** | | | | |
| **Desainer Studio** | | | | |
| **Simulasi Klien** | | | | |
| **QC / Developer** | | | | |
