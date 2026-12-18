# Panduan Deploy Produksi VPS / Docker — Efika Creative (Opsi A)

Arsitektur **Modular Monolith (Next.js Standalone + PostgreSQL 16 + Persistent Uploads / Cloudflare R2)** ini dirancang untuk stabilitas jangka panjang tanpa limit *serverless timeout* dan biaya VPS yang hemat.

## 1. Persiapan Environment Produksi (`.env`)
Di server VPS (Ubuntu 22/24 dengan Docker & Docker Compose terpasang), buat file `.env` di root repo:

```env
POSTGRES_USER=efika
POSTGRES_PASSWORD=GANTI_PASSWORD_DB_YANG_KUAT
POSTGRES_DB=efika_creative

NEXT_PUBLIC_APP_URL=https://efikacreative.id
NEXT_PUBLIC_SITE_URL=https://efikacreative.id
NEXT_PUBLIC_ADMIN_WA_PHONE=6281382670872
NEXT_PUBLIC_ADMIN_WA_DISPLAY=+62 813-8267-0872

# Generate dengan: openssl rand -hex 32
AUTH_SESSION_SECRET=GANTI_DENGAN_64_KARAKTER_HEX_ACAK

# Efika AI (Gemini)
GEMINI_API_KEY=TEMPEL_KEY_GEMINI_BARU_ANDA
GEMINI_MODEL=gemini-3.5-flash-lite

# Opsional (Disarankan saat file master .ZIP makin besar): Cloudflare R2 / S3
S3_ENDPOINT=
S3_REGION=auto
S3_BUCKET=efika-creative-private
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
```

## 2. Jalankan Stack Produksi
```bash
docker compose -f docker-compose.prod.yml up -d --build
```

## 3. Sinkronisasi Skema Database & Seed 2 Akun Awal (Sekali di Awal)
```bash
npx prisma db push
SEED_ADMIN_PASSWORD="PasswordAdminBaru!" SEED_STUDIO_PASSWORD="PasswordStudioBaru!" npm run db:seed
```

## 4. Cek Kesehatan Server
```bash
curl http://localhost:3000/api/health
# Target: {"status":"ok","database":"connected","uptimeSec":...}
```

## 5. HTTPS & Domain (Caddy / Nginx / Cloudflare)
Arahkan domain `efikacreative.id` ke IP VPS, lalu pasang reverse proxy HTTPS (paling praktis menggunakan **Caddy** atau **Coolify** otomatis SSL Let's Encrypt) menuju `127.0.0.1:3000`, serta aktifkan **Cloudflare WAF** di depan domain untuk proteksi DDoS & bot.

## 6. Backup Harian Database Otomatis
Aktifkan cron harian (jam 02:00 WIB) untuk menjaga data proyek & klien tetap aman (menyimpan 14 hari terakhir):
```bash
chmod +x scripts/backup-postgres.sh
# Tambahkan ke crontab -e:
0 2 * * * /path/to/EFIKACREATIF/scripts/backup-postgres.sh >> /var/log/efika-backup.log 2>&1
```
