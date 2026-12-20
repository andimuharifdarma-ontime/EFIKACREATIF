# Panduan Deploy Gratis: Vercel + Neon PostgreSQL + Cloudflare R2

Panduan ini menyiapkan platform **Efika Creative Studio** dengan biaya **Rp 0/bulan** menggunakan:
- **Vercel (Hobby):** Hosting Next.js 15 + HTTPS otomatis
- **Neon (Free Tier):** PostgreSQL 16 Serverless (**512 MB**, auto-wake instan)
- **Cloudflare R2 (Free Tier):** Object Storage S3-compatible (**10 GB/bulan**, 0 biaya egress) untuk bukti transfer, brief PDF, preview desain, dan Master `.ZIP`

---

## Langkah 1 — Buat Bucket & API Token Cloudflare R2 (Gratis 10 GB)

1. Login ke [dash.cloudflare.com](https://dash.cloudflare.com/) → menu **R2 Object Storage** → aktifkan R2 (paket gratis: 10 GB storage, 1 juta write, 10 juta read/bulan).
2. Klik **Create bucket**:
   - **Bucket name:** `efika-creative-private`
   - **Location:** `APAC` (Asia Pasifik, terdekat dengan Indonesia)
   - **Public access:** Biarkan **OFF** (privat, karena seluruh berkas diakses via presigned URL berizin RBAC dari `/api/files/[id]`).
3. Di halaman **R2 Overview**, salin **Account ID** Anda → bentuk endpoint-nya:
   ```text
   https://<ACCOUNT_ID>.r2.cloudflarestorage.com
   ```
4. Klik **Manage R2 API Tokens** → **Create API token**:
   - **Token name:** `efika-creative-prod`
   - **Permissions:** `Object Read & Write`
   - **Specify bucket(s):** pilih `efika-creative-private`
   - Klik **Create API Token**, lalu simpan **Access Key ID** dan **Secret Access Key**.

---

## Langkah 2 — Import Repo & Pasang Neon PostgreSQL di Vercel

1. Login ke [vercel.com](https://vercel.com/) dengan akun GitHub Anda.
2. Klik **Add New → Project** → pilih repo **`EFIKACREATIF`**.
3. **Environment Variables** — tambahkan variabel berikut sebelum klik Deploy (atau di **Settings → Environment Variables**):

| Variabel | Nilai |
| :--- | :--- |
| `NEXT_PUBLIC_APP_URL` | `https://<nama-proyek>.vercel.app` *(atau domain custom Anda)* |
| `NEXT_PUBLIC_SITE_URL` | `https://<nama-proyek>.vercel.app` |
| `NEXT_PUBLIC_ADMIN_WA_PHONE` | `6281382670872` |
| `NEXT_PUBLIC_ADMIN_WA_DISPLAY` | `+62 813-8267-0872` |
| `NEXT_PUBLIC_DEMO_MODE` | `false` |
| `AUTH_SESSION_SECRET` | Hasil `openssl rand -hex 32` (64 karakter acak) |
| `S3_ENDPOINT` | `https://<ACCOUNT_ID>.r2.cloudflarestorage.com` |
| `S3_REGION` | `auto` |
| `S3_BUCKET` | `efika-creative-private` |
| `S3_ACCESS_KEY_ID` | Access Key ID dari Cloudflare R2 |
| `S3_SECRET_ACCESS_KEY` | Secret Access Key dari Cloudflare R2 |
| `GEMINI_API_KEY` | Gemini API Key produksi (sudah dirotasi) |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` |
| `GOOGLE_CLIENT_ID` | OAuth Client ID dari Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | OAuth Client Secret produksi (sudah dirotasi) |
| `GOOGLE_REDIRECT_URI` | `https://<nama-proyek>.vercel.app/api/integrations/google/callback` |

4. Hubungkan **Neon PostgreSQL**:
   - Buka proyek di Vercel → tab **Storage** → **Create Database** → pilih **Neon (Serverless Postgres)**.
   - Pilih region **Singapore (`ap-southeast-1`)**.
   - Vercel otomatis menyuntikkan **`DATABASE_URL`** (pooled) dan **`DATABASE_URL_UNPOOLED`** (direct) ke Environment Variables proyek.
5. Klik **Deploy** (atau **Redeploy** setelah semua env var lengkap).

---

## Langkah 3 — Inisialisasi Tabel & 4 Akun Staf di Neon (1 Perintah)

Jalankan sekali dari laptop Anda menggunakan `DATABASE_URL` dan `DATABASE_URL_UNPOOLED` dari dashboard Neon/Vercel:

```bash
DATABASE_URL="postgresql://..." \
DATABASE_URL_UNPOOLED="postgresql://..." \
npm run db:init
```

Perintah `npm run db:init` otomatis menjalankan `prisma db push` (membuat seluruh 16 tabel) lalu `prisma/seed.ts` (membuat 4 akun staf inti + pengaturan studio default, dengan seluruh data transaksi tetap `0`).

> **Opsional (Password Produksi Kustom):** Anda bisa menimpa password awal saat seed dengan menambahkan `SEED_ADMIN_PASSWORD`, `SEED_STUDIO_PASSWORD`, dan `SEED_DESIGNER_PASSWORD`.

---

## Langkah 4 — Update Google OAuth Redirect URI (untuk Auto Google Meet)

1. Buka [Google Cloud Console → APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials).
2. Edit OAuth 2.0 Client ID Anda → tambahkan **Authorized redirect URI** baru:
   ```text
   https://<nama-proyek>.vercel.app/api/integrations/google/callback
   ```
3. Simpan, lalu login sebagai Admin di `https://<nama-proyek>.vercel.app/admin/jadwal` dan klik **Hubungkan Google Calendar** (cukup 1 kali).

---

## Langkah 5 — Verifikasi Deploy

Buka `https://<nama-proyek>.vercel.app/api/health` di browser — pastikan responsnya:

```json
{
  "status": "ok",
  "database": "connected",
  "storage": "r2_s3"
}
```

Jika `database` bernilai `"connected"` dan `storage` bernilai `"r2_s3"`, berarti **Vercel + Neon + Cloudflare R2** sudah tersambung penuh dan siap digunakan!
