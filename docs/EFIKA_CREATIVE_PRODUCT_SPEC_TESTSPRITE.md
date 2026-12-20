# Efika Creative Platform — Product Specification Document

## 1. Product Overview
**Efika Creative Platform** is a full-stack integrated web application for **Efika Creative Studio** (Bandung, Indonesia), specializing in Visual Brand Identity, Packaging & Graphic Design, and 2D Animation & Motion.

The platform connects:
- **Public Visitors / Prospective Clients** — discover portfolio, services, articles, chat with Efika AI (Gemini 3.5 Flash-Lite), and submit project consultation briefs.
- **Admin** — manages incoming leads, creates private Deal/Quotation links, verifies DP & final payments, manages client/staff accounts, oversees Google Calendar Auto-Meet scheduling, incentives, and studio settings.
- **Creative Director (CD)** — manages studio workflow, is the **exclusive role** allowed to plot primary PIC Designers and supporting team members (`supportDesignerIds[]`) per project, monitors schedules, drafts, revisions, and publications.
- **Designer** — views assigned projects, uploads draft previews & final Master `.ZIP` files, resolves client revisions directly, tracks incentives, and publishes non-NDA case studies.
- **Client** — logs into a private portal after submitting DP 50%, must change temporary password on first login, tracks 5-stage milestones, requests direct revisions to the design team, books review meetings, manages NDA privacy per project, uploads final payment proof, and downloads Master `.ZIP` files once fully paid.

## 2. Architecture & Environment
- **Framework:** Next.js 15.5 (App Router, `output: "standalone"`), React, TypeScript, Tailwind CSS
- **Database:** PostgreSQL 16 via Prisma ORM
- **Auth & RBAC:** Custom `scrypt` password hashing + HMAC-SHA256 HTTP-only session cookie with middleware route protection for `/admin`, `/studio`, and `/client`
- **External Integrations:** Google Gemini (`gemini-3.5-flash-lite`) with prompt-injection guard & rate limiting; Google Calendar API OAuth2 for real Auto Google Meet link generation & email invites; `pdf-lib` for Quotation, DP Receipt, and Final Invoice PDFs
- **Local Base URL:** `http://localhost:3000`

## 3. Core Functional Requirements (Routes & Expected Behavior)

### A. Public Website & Efika AI (No Login Required)
- **`/` (Landing Page):** Editorial showcase with dark/light theme toggle, 3D scroll motion, workflow deck, featured artworks, CTA links to `/konsultasi`, `/portofolio`, `/layanan`, and `/ai`. Must have zero horizontal overflow, clean desktop/mobile layout, zero console errors, valid canonical/JSON-LD SEO metadata (`/robots.txt`, `/sitemap.xml`).
- **`/layanan`:** Service package catalog (`Visual Brand Identity`, `Packaging & Graphic`, `2D Animation & Motion`) without requiring login.
- **`/portofolio` & `/portofolio/[slug]`:** Filterable case study showcase and detail view (NDA-locked projects must never appear).
- **`/artikel` & `/artikel/[slug]`:** Studio journal articles list and detail pages.
- **`/ai` (Efika AI Consultant):** Multi-turn chat backed by `POST /api/ai/chat` (Gemini 3.5 Flash-Lite), dark/light semantic tokens, clean formatted bullet output (no raw `**` markdown or XSS HTML), live `Gemini Aktif · 24/7` badge, WhatsApp escalation URL carrying conversation summary, deterministic prompt-injection refusal (`mode: "guarded"`), and per-IP rate limiting (`15 req/min`, returning `429`).
- **`/konsultasi`:** Consultation & brief submission form (`POST /api/leads`) with automatic Rupiah currency formatting, optional PDF/image brief attachment upload (`POST /api/uploads`), validation errors for invalid input, and confirmation modal with pre-filled WhatsApp CTA.

### B. Private Deal Link, Payments & Authentication
- **`/deal/[token]` (No Public Navbar):** Private quotation page for a prospective client showing scope, deliverables, SOP & NDA checkbox, studio bank details, DP 50% amount (calculated **strictly server-side** from quotation total; client tampering ignored), Quotation PDF download (`/api/pdf/quotation/[code]`), proof-of-payment upload gate, and immediate generation of one-time client temporary password (`EFK-XXXX-TMP`) for new accounts (repeat orders for active clients never duplicate accounts or overwrite personal passwords).
- **`/login`:** Role-based login redirecting `admin → /admin`, `creative_director / designer → /studio`, `client → /client`, or `mustChangePassword: true → /ganti-password`.
- **`/ganti-password`:** Mandatory password change screen for first-time temporary password logins (empty inputs by default, minimum 8 chars + letters & numbers + matching confirmation, displaying authenticated user email from `/api/auth/me`).
- **`/lupa-password` & `/reset-password`:** Password recovery flow with Admin fallback reset (`/admin/akun`).
- **Session Protection:** Unauthenticated requests to `/admin`, `/studio`, or `/client` must redirect (`307`) to `/login?next=...`.

### C. Admin Portal (`/admin`)
- **`/admin`:** Overview metrics and quick navigation.
- **`/admin/leads`:** Lists consultation leads from PostgreSQL; converts lead into a private Deal Link (`QT-YYYY-NNN` at `/deal/[token]`).
- **`/admin/pembayaran`:** Lists DP and final settlement submissions; verifying DP activates the project (`status: "berjalan"`, `paymentStatus: "dp_verified"`, Milestone 1 completed, issues `KWT-DP-...` PDF); verifying final payment unlocks Master `.ZIP` download (`status: "selesai"`, `paymentStatus: "paid_full"`, marks incentives `siap_cair`, issues `INV-LNS-...` PDF).
- **`/admin/proyek` & `/admin/klien`:** Master project and client management views (Admin **cannot** plot PIC designers; exclusive to Creative Director).
- **`/admin/jadwal`:** Manages client meeting bookings, Google Calendar OAuth connection card, 1-click Auto Google Meet creation (real `https://meet.google.com/xxx-yyyy-zzz` link; placeholder URLs rejected with `400`), and full-width **Audit Trail** card placed **below** meetings with numbered pagination (`1, 2, ...`, 6 items/page).
- **`/admin/insentif`:** Tracks designer incentives; marking paid (`dicairkan`) persists in PostgreSQL.
- **`/admin/akun`:** Creates staff accounts, resets user passwords (`EFK-XXXX-TMP`), toggles account active/inactive status (inactive accounts rejected on login with `401`).
- **`/admin/pengaturan`:** Updates studio name, WhatsApp number, bank details, QRIS, SOP, and NDA templates; changes sync live to `/deal/[token]`.

### D. Studio Portal (`/studio` — Creative Director & Designer)
- **`/studio` & `/studio/proyek/[id]`:** Project workspace and 5-stage milestone tracking (`1. Kickoff`, `2. Eksplorasi`, `3. Draft Awal`, `4. Revisi`, `5. Finalisasi Master`).
  - **Exclusive RBAC:** Only **`creative_director`** sees `Perlu Plotting CD` filter and `Atur PIC & Tim Proyek` modal to assign `picDesignerId` + `supportDesignerIds[]`. Designers and Admin receive `403 Forbidden` on plotting API calls and must not see plotting controls.
- **`/studio/tugas`:** Shows active assigned tasks for the logged-in designer (both primary PIC and supporting team member).
- **`/studio/file`:** Uploads Draft previews (auto-advances to Milestone 3 / `60%`) and final Master `.ZIP` (auto-advances to Milestone 5 / `100%`).
- **`/studio/revisi`:** Displays client revision notes directly; marking complete persists permanently in PostgreSQL and advances to Milestone 4 / `80%`.
- **`/studio/kalender`:** Team meeting schedule view.
- **`/studio/insentif`:** Read-only designer incentive payout status.
- **`/studio/publikasi`:** Publishes portfolio case studies & articles; **strictly blocks** publication of projects with `ndaEnabled: true` (`403 NDA_LOCKED`).

### E. Client Portal (`/client`)
- **`/client`:** Overview spotlight & 5-stage milestones. For new clients with `0` projects, displays a clean empty state (no demo toggle buttons).
- **`/client/proyek` & `/client/proyek/[id]`:** Project list and detail views scoped strictly to `clientId` (anti-IDOR).
- **`/client/revisi`:** Views draft previews and submits structured revision notes directly to the design team.
- **`/client/pembayaran`:** Views payment statuses, uploads final settlement proof, downloads Receipt/Invoice PDFs, and unlocks Master `.ZIP` download only after `paid_full` verification (`403 MASTER_FILE_LOCKED` before settlement).
- **`/client/jadwal`:** Requests and views confirmed review meetings (**no Audit Trail panel** shown to clients).
- **`/client/profil`:** Shows authenticated client identity (no hardcoded fallback identities) and per-project NDA toggle (or helpful empty state when `0` projects).

## 4. Non-Functional & Security Requirements
- **Zero Internal Spec Codes in UI:** No internal PRD/Figma labels (`A-0x`, `T-0x`, `C-0x`, `FR-xx`, `NFR-xx`, `ERD #x`) exposed in user-facing UI.
- **File Upload Validation (`POST /api/uploads`):** Only `PNG`, `JPG`, `WEBP`, `PDF`, `ZIP` allowed, max `25 MB`. Dangerous types (`.html`, `.svg`, `.exe`) rejected with `400`.
- **API Authorization & Anti-IDOR:** Every protected mutation enforces session + role RBAC (`401`/`403`) and strict ownership checks across clients (`403`/`404`).
- **Security Headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Permissions-Policy`, `Strict-Transport-Security`.
- **Accessibility & Responsive Design:** Mobile-first (`390px` viewport without horizontal overflow), semantic labels, keyboard focus rings, WCAG AA contrast across Light and Dark modes on public pages.
- **Current Database State:** Clean production-ready state (`0` sample client projects/leads). Active test accounts should be verified carefully without leaving unwanted sample records.
