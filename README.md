# Efika Creative — Integrated Digital Platform

Platform web terintegrasi untuk **Efika Creative Studio** yang menyatukan Website Publik bebas login, Tautan Khusus SOP & DP 50%, Portal Klien, Portal Admin Operasional, dan Portal Tim Desain dalam satu arsitektur modular dan 100% tanpa vendor lock-in:

- **Frontend & BFF:** Next.js 15 (App Router) + React 19 + Tailwind CSS v4 + TypeScript Strict
- **Database & ORM:** PostgreSQL 16 + Prisma ORM v6 (`prisma/schema.prisma`, `prisma/seed.ts`, `docker-compose.yml`)
- **Auth & RBAC:** Custom Secure Session Auth (`crypto.scrypt` password hashing + signed `HttpOnly` HMAC-SHA256 cookie + Edge Middleware RBAC)
- **Object Storage:** Cloudflare R2 / AWS S3 / MinIO presigned URLs (`src/lib/storage/files.ts`)
- **AI & Dokumen:** Google Gemini API (`@google/genai`) + Server-side PDF Engine (`pdf-lib`)

## Menjalankan Secara Lokal

### 1. Mode Demo Cepat (Tanpa Setup Database)
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`. Seluruh 5 zona langsung aktif dengan Interactive Demo Mode lintas portal.

### 2. Mode PostgreSQL Penuh (Docker Lokal / VPS / Neon / Railway)
```bash
docker compose up -d
cp .env.example .env.local
# Pastikan DATABASE_URL & AUTH_SESSION_SECRET terisi di .env.local dan .env
npm run db:push
npm run db:seed
npm run dev
```

## Skrip Verifikasi & Guardrail Modularitas

```bash
npm run typecheck         # Validasi TypeScript strict
npm test                  # Unit test aturan bisnis, API gates & custom auth
npm run build             # Prisma generate + Next.js production build
npm run check:modularity  # Audit ukuran baris seluruh file di src/ (hard cap ≤ 300)
```
