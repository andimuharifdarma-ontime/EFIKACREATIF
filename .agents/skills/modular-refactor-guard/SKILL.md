---
name: modular-refactor-guard
description: >-
  Audits file line counts and refactors bloated pages, god components, or monolithic modules
  into clean, modular, single-responsibility files (strictly keeping pages under 200 lines
  and components under 300 lines so no file ever approaches 1000+ lines). Use whenever
  creating new pages, adding features to existing screens, or cleaning up/refactoring code.
---

# Modular Refactor Guard

Skill ini menjaga codebase tetap bersih, modular, dan mudah dirawat sehingga **tidak ada satu pun halaman atau file yang membengkak hingga 500–1.000+ baris**.

## Batas Baris Kode (Thresholds)

| Kategori File | Warning | Hard Cap (Wajib Split) |
| :--- | :---: | :---: |
| Page / Route Entry (`page.tsx`, `*Page.tsx`, `*View.*`) | > 150 baris | **> 200 baris** |
| Feature / UI Component | > 220 baris | **> 300 baris** |
| Hook / Service / Controller / Util | > 150 baris | **> 250 baris** |

## Workflow Wajib

### 1. Audit Ukuran File
Jalankan skrip audit pada direktori kode (mis. `src` atau `app`):

```bash
bash .agents/skills/modular-refactor-guard/scripts/check-file-sizes.sh src
```

Skrip akan mendaftar seluruh file yang masuk kategori `WARN` (> 220 baris) dan `FAIL` (> 300 baris), diurutkan dari yang terbesar.

### 2. Diagnosis Penyebab Bloat
Sebelum memecah file, klasifikasikan bagian mana yang membuat file membengkak:
1. **Inline sub-UI / sections** (header, filter bar, table row, card, modal, drawer, empty state) → pindahkan ke `features/<domain>/components/`.
2. **State + side-effects + data fetching** (`useState`, `useEffect`, query, mutation, form handler) → ekstrak ke custom hook `features/<domain>/hooks/use<Feature>.ts`.
3. **API calls / DB queries / mapping payload** → ekstrak ke `features/<domain>/services/<domain>.service.ts`.
4. **Validation schemas & TypeScript interfaces** → ekstrak ke `features/<domain>/schemas/` dan `features/<domain>/types/`.
5. **Pure helpers / formatters / static lookup tables** → ekstrak ke `features/<domain>/utils/` atau `constants/`.
6. **Conditional boolean prop sprawl** (`isAdmin`, `isEdit`, `showFooter`) → terapkan pola di skill `composition-patterns` (compound components / explicit variants).

### 3. Playbook Pemecahan Page (Thin Orchestrator Pattern)
Target akhir file halaman (`page.tsx` / `*Page.tsx`) hanya berisi:
- Pengambilan data awal / pemanggilan custom hook utama
- Penanganan state level halaman (loading / error / empty)
- Komposisi komponen section secara deklaratif (≤ 150–200 baris)

Contoh struktur hasil refactor:
```text
src/features/projects/
├── components/
│   ├── ProjectHeader.tsx        # ~50 baris
│   ├── ProjectFilters.tsx       # ~80 baris
│   ├── ProjectTable.tsx         # ~120 baris
│   ├── ProjectStatusBadge.tsx   # ~40 baris
│   └── CreateProjectModal.tsx   # ~140 baris
├── hooks/
│   └── useProjectsPage.ts       # ~90 baris
├── services/
│   └── projects.service.ts      # ~100 baris
├── schemas/
│   └── project.schema.ts        # ~50 baris
└── types/
    └── project.types.ts         # ~45 baris
```

### 4. Aturan Refactor Aman (Behavior-Preserving)
- Ekstrak **satu tanggung jawab per langkah** (mis. mulai dari types/schemas → services → hooks → sub-components).
- Hindari *prop drilling* lebih dari 2 level; gunakan komposisi `children`, compound component, atau scoped context.
- Jangan buat *premature over-abstraction* (file 10 baris yang tidak punya batas tanggung jawab jelas). Setiap modul harus punya nama dan tujuan domain yang nyata (*deep modules* — lihat skill `improve-codebase-architecture`).

### 5. Verifikasi Akhir
1. Jalankan ulang `bash .agents/skills/modular-refactor-guard/scripts/check-file-sizes.sh src` — pastikan **0 FAIL**.
2. Jalankan typecheck, lint, dan test/build untuk memastikan tidak ada regresi.
