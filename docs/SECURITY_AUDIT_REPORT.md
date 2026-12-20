# Efika Creative Platform — Security Audit Report (Cloudflare `security-audit` Methodology)

- **Tanggal Audit:** 2026-12-20
- **Cakupan:** Focused Source-First Security Audit — seluruh **53 file** permukaan serangan (`src/app/api/**`, `src/lib/**`, `src/middleware.ts`), mengacu pada `ATTACK-CLASSES.md` (Access Control, Injection, Session & Account Lifecycle, Resource/File Handling, Crypto & Secrets, Business Logic, AI/LLM).
- **Mode:** Guidance / Scoped Source Audit + Immediate Remediation & Regression Verification.

---

## Ringkasan Eksekutif

| Severity | Ditemukan | Diperbaiki | Tersisa |
| :--- | :---: | :---: | :---: |
| **Critical** | 0 | 0 | **0** |
| **High** | 5 | 5 | **0** |
| **Medium** | 2 | 2 | **0** |
| **Low** | 1 *(pre-audit RBAC upload `8954315`)* | 1 | **0** |
| **Total** | **8** | **8** | **0** |

Seluruh **8 temuan nyata** yang melanggar batas kepercayaan (*trust boundary*) telah diperbaiki dengan perubahan paling minimal dan efektif, diverifikasi ulang dengan `tsc --noEmit`, `vitest run`, `check:modularity` (`0 FAIL`), `next build`, dan verifikasi **TestSprite MCP**.

---

## Daftar Temuan & Perbaikan

### SEC-01 — [HIGH] Exposure of Encrypted OAuth Refresh Token & Admin Email on Public Deal Endpoint
- **Lokasi:** `src/app/api/deals/[token]/route.ts` (`GET`)
- **Trust Boundary:** Unauthenticated holder of `/deal/[token]` → `StudioSetting` row in PostgreSQL.
- **Temuan:** `prisma.studioSetting.findUnique({ where: { id: "default" } })` tanpa `select` mengembalikan seluruh kolom termasuk `googleRefreshTokenEnc` dan `googleCalendarEmail` pada respons JSON publik.
- **Perbaikan:** Dibatasi dengan `select` eksplisit hanya pada kolom publik (`studioName`, `waPhone`, `bankName`, `bankAccount`, `bankHolder`, `qrisUrl`, `sopTemplate`, `ndaTemplate`).

### SEC-02 — [HIGH] Cross-Client IDOR Ownership Bypass on Payment Submission
- **Lokasi:** `src/app/api/payments/route.ts` (`POST`)
- **Trust Boundary:** Authenticated `client` → another client's `Project` & `Quotation`.
- **Temuan:** Pemeriksaan kepemilikan `proj.clientId === session.userId` sebelumnya hanya berjalan di dalam blok `if (!quotationId && parsed.data.projectId)`. Klien jahat yang mengirim `quotationId` sekaligus `projectId` milik korban dapat melewati pengecekan tersebut dan mengubah `project.paymentStatus` korban.
- **Perbaikan:** Selalu memverifikasi kepemilikan `projectId` (`proj.clientId === session.userId`), kecocokan `quotationId === proj.quotationId`, dan kepemilikan `quotation.clientEmail === session.email` untuk semua permintaan role `client`.

### SEC-03 — [HIGH] Account Enumeration, PII Email Leak via Phone Prefix & Broken 6-Digit OTP Hash
- **Lokasi:** `src/app/api/auth/forgot-password/route.ts`, `src/app/api/auth/reset-password/route.ts`, `src/lib/auth/password.ts`
- **Trust Boundary:** Unauthenticated caller → User account directory & password reset flow.
- **Temuan:** Pencarian `phoneWa: { contains: ... }` memungkinkan 4 digit awalan (mis. `"0813"`) mencocokkan akun staf/klien dan membocorkan `email: user.email` di respons; selain itu `hashPassword(otp)` gagal pada OTP 6 digit (`min 8`) dan `/api/auth/reset-password` belum memiliki rate-limit OTP.
- **Perbaikan:** Mewajibkan pencocokan email eksak atau nomor WhatsApp eksak (`>= 9` digit), menghapus `email` dari respons `forgot-password`, menambahkan `hashSecretToken()` berbasis `scrypt` untuk OTP, dan menambahkan rate-limit 5 percobaan / 15 menit pada `reset-password`.

### SEC-04 — [HIGH] Unauthenticated Enumeration of Financial PDFs (Quotation, Receipt, Invoice)
- **Lokasi:** `src/app/api/pdf/[type]/[code]/route.ts`, `src/features/deal-checkout/components/DealStepSop.tsx`, `src/features/deal-checkout/components/DealStepReceipt.tsx`
- **Trust Boundary:** Unauthenticated visitor → Client financial & PII PDF documents.
- **Temuan:** Endpoint `/api/pdf/[type]/[code]` belum memverifikasi sesi atau token sehingga kode berurutan (`QT-...`, `KWT-...`, `INV-PRJ-...`) dapat diunduh siapa saja.
- **Perbaikan:** Akses tanpa login kini hanya diizinkan jika menyertakan `dealToken` berentropi tinggi yang cocok persis (`?token=<dealToken>` atau path `dealToken`); seluruh unduhan dengan kode sekuensial wajib melalui sesi login staf atau klien pemilik dokumen (`401`/`403`).

### SEC-05 — [HIGH] Deactivated Account Session Persistence (Revocation Gap)
- **Lokasi:** `src/lib/auth/rbac.ts` (`getCurrentSession`)
- **Trust Boundary:** Deactivated user (`isActive: false`) holding previously issued 7-day cookie → Protected API routes.
- **Temuan:** `getCurrentSession()` hanya memverifikasi tanda tangan HMAC cookie tanpa mengecek status `isActive` dan `role` terbaru di PostgreSQL.
- **Perbaikan:** `getCurrentSession()` kini memverifikasi `user.isActive === true` dan `user.role === session.role` secara langsung ke database sehingga penonaktifan akun langsung memutus akses API seketika.

### SEC-06 — [MEDIUM] Low-Entropy Deal Token (24-bit) & Unenforced Deal Link Expiration
- **Lokasi:** `src/app/api/deals/route.ts`, `src/app/api/deals/[token]/route.ts`, `src/lib/db/deal-provisioning.ts`
- **Temuan:** `dealToken` sebelumnya hanya memakai `randomBytes(3)` (24-bit) dan `POST /api/deals/[token]` belum menolak penawaran yang melewati `expiresAt`.
- **Perbaikan:** Entropi `dealToken` dinaikkan ke `randomBytes(12)` (96-bit) dan aksi `accept_sop` / `submit_dp` pada penawaran kedaluwarsa ditolak dengan `HTTP 410 Gone`.

### SEC-07 — [MEDIUM] Password Hash Exposed in Admin Account API Response & OAuth State Cookie Consistency
- **Lokasi:** `src/app/api/admin/accounts/route.ts`, `src/app/api/integrations/google/connect/route.ts`
- **Temuan:** `create_staff` & `toggle_active` mengembalikan objek `user` Prisma utuh termasuk kolom `passwordHash`; cookie state OAuth Google belum memakai helper `getSessionCookieOptions(600)`.
- **Perbaikan:** Menambahkan `SAFE_USER_SELECT` yang meniadakan `passwordHash` & `resetTokenHash` di seluruh respons `/api/admin/accounts`, dan menyeragamkan opsi cookie state OAuth.

### SEC-08 — [LOW] Client Upload Category RBAC Gap (`qris` & `service_cover`)
- **Lokasi:** `src/app/api/uploads/route.ts` *(diperbaiki di commit `8954315`)*
- **Perbaikan:** Menambahkan blokir `HTTP 403` untuk role `client` pada kategori `service_cover` dan `qris`.

---

## Catatan Operasional Sebelum Go-Live Publik
1. **Rotasi Kredensial Pengembangan:** Rotasi **Gemini API Key**, **Google OAuth Client Secret**, **TestSprite API Key**, dan password database **Neon** yang sempat tampil di sesi pengembangan sebelum rilis publik.
2. **Environment Produksi Vercel:** Pastikan `NEXT_PUBLIC_APP_URL` dan `NEXT_PUBLIC_SITE_URL` memakai `https://...` agar cookie sesi selalu menegakkan `Secure=true`, serta pasang kredensial **Cloudflare R2** agar unggahan file tersimpan permanen di object storage privat.
3. **Opsi Full Multi-Agent Unit Review:** Jika ke depan dibutuhkan audit penuh lintas seluruh 281 file termasuk dependensi lockfile (OSV), `advise.cjs` mencatat estimasi ~36 unit / ~92 agen (~1,8 jam).
