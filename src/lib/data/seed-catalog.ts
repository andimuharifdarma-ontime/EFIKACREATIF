import type { ArticleItem, PortfolioItem, ServiceItem } from "@/lib/domain/types";

export const SEED_SERVICES: ServiceItem[] = [
  {
    id: "svc-01",
    slug: "visual-brand-identity",
    code: "01",
    name: "Visual Brand Identity",
    tagline: "Identitas merek yang tajam, hangat, dan konsisten di setiap titik temu.",
    description:
      "Perancangan logo strategis, sistem warna & tipografi, brand guideline PDF, hingga aplikasi stationery dan kemasan retail.",
    deliverables: [
      "Logo Utama & Variasi",
      "Brand Guideline PDF",
      "Sistem Warna & Tipografi",
      "Mockup Kemasan & Stationery",
    ],
    basePrice: 4500000,
    estimatedDays: 14,
    accentHex: "#FF4632",
  },
  {
    id: "svc-02",
    slug: "graphic-design",
    code: "02",
    name: "Graphic Design & Kemasan",
    tagline: "Kemasan siap cetak & materi kampanye yang menonjol di rak dan feed.",
    description:
      "Desain kemasan pouch/box CMYK siap produksi, template media sosial terstruktur, katalog produk, dan aset promosi digital.",
    deliverables: [
      "Desain Kemasan CMYK Siap Cetak",
      "Template Konten Media Sosial",
      "File Master AI / EPS / PDF",
      "Panduan Produksi Cetak",
    ],
    basePrice: 2500000,
    estimatedDays: 10,
    accentHex: "#0056F3",
  },
  {
    id: "svc-03",
    slug: "2d-animation",
    code: "03",
    name: "2D Animation & Motion",
    tagline: "Ceritakan nilai produk lewat animasi 2D yang ekspresif dan mudah dicerna.",
    description:
      "Video explainer 2D, bumper identitas brand, ilustrasi karakter kustom, serta motion konten reels & iklan digital.",
    deliverables: [
      "Storyboard & Script Visual",
      "Ilustrasi Karakter 2D Kustom",
      "Export Full HD & Vertikal 9:16",
      "Sound Mixing & Subtitle",
    ],
    basePrice: 6000000,
    estimatedDays: 21,
    accentHex: "#FF8528",
  },
];

export const SEED_PORTFOLIOS: PortfolioItem[] = [
  {
    id: "pf-01",
    slug: "kopi-senja-roastery",
    title: "Rebranding & Kemasan Kopi Senja Roastery",
    clientBrand: "Kopi Senja Roastery",
    industry: "F&B",
    serviceCategory: "Visual Brand Identity",
    year: 2026,
    summary:
      "Transformasi identitas kopi lokal menjadi brand artisanal hangat yang siap bersaing di rak retail modern.",
    challenge:
      "Kemasan lama kurang menonjol di rak ritel dan belum memiliki sistem warna varian rasa yang mudah dibedakan pembeli.",
    solution:
      "Membangun logomark geometris hangat, tipografi editorial, serta kemasan pouch 250g & 1kg berkode warna kontras.",
    deliverables: ["Logo System", "Pouch 250g & 1kg", "Brand Guideline", "Cup & Sleeve"],
    accentHex: "#FF4632",
    isPublished: true,
  },
  {
    id: "pf-02",
    slug: "bloom-skincare-essentials",
    title: "Identitas Visual & Kampanye Bloom Skincare",
    clientBrand: "Bloom Skincare",
    industry: "Fashion & Beauty",
    serviceCategory: "Graphic Design & Kemasan",
    year: 2026,
    summary:
      "Sistem visual perawatan kulit natural yang bersih, menenangkan, dan mudah dipindai oleh audiens dewasa.",
    challenge:
      "Label botol dan konten media sosial sebelumnya terlalu padat teks sehingga pesan bahan aktif utama tenggelam.",
    solution:
      "Menyusun ulang hierarki tipografi minimalis, palet linen-botanical lembut, dan 30 template kampanye peluncuran.",
    deliverables: ["Bottle Label System", "Box Packaging", "30 Social Templates", "Art Direction"],
    accentHex: "#FF8528",
    isPublished: true,
  },
  {
    id: "pf-03",
    slug: "dapoer-rasa-nusantara",
    title: "Modernisasi Kemasan Dapoer Rasa Nusantara",
    clientBrand: "Dapoer Rasa",
    industry: "F&B",
    serviceCategory: "Graphic Design & Kemasan",
    year: 2025,
    summary:
      "Penyegaran kemasan bumbu tradisional Indonesia agar tetap autentik sekaligus modern di pasar ekspor.",
    challenge:
      "Pelanggan sering tertukar antar varian rasa karena warna latar dan tata letak label hampir seragam.",
    solution:
      "Menerapkan kode warna semantik per varian rasa dan ilustrasi rempah minimalis yang langsung terbaca dari jarak 2 meter.",
    deliverables: ["6 Varian Label", "Ilustrasi Rempah", "File Siap Cetak CMYK"],
    accentHex: "#0056F3",
    isPublished: true,
  },
  {
    id: "pf-04",
    slug: "nutrify-2d-campaign",
    title: "Serial Explainer 2D Animation Nutrify Health",
    clientBrand: "Nutrify Indonesia",
    industry: "Pendidikan & Kesehatan",
    serviceCategory: "2D Animation & Motion",
    year: 2026,
    summary:
      "Video animasi 2D berdurasi 60 detik untuk edukasi nutrisi harian keluarga muda Indonesia.",
    challenge:
      "Informasi gizi dan manfaat produk sebelumnya disampaikan dalam brosur padat yang jarang dibaca tuntas.",
    solution:
      "Merancang karakter 2D ramah keluarga dengan alur cerita visual 3 babak dan ritme motion yang ringan diikuti.",
    deliverables: ["Character Sheet", "Storyboard", "3 Video Explainer 60s", "Reels Cutdowns"],
    accentHex: "#15803D",
    isPublished: true,
  },
];

export const SEED_ARTICLES: ArticleItem[] = [
  {
    id: "art-01",
    slug: "panduan-rebranding-umkm-naik-kelas",
    title: "Panduan Rebranding UMKM Agar Siap Masuk Retail Modern",
    category: "Brand Strategy",
    excerpt:
      "Kenali 5 indikator kapan brand Anda perlu penyegaran identitas visual serta cara menyiapkan brief yang tepat sebelum konsultasi.",
    readMinutes: 5,
    publishedAt: "2026-12-04",
    authorName: "Ihsan Nuruddin · Creative Director",
    content: [
      "Identitas visual bukan sekadar logo bagus, melainkan cara tercepat calon pembeli menilai kredibilitas produk Anda dalam 3 detik pertama di rak maupun media sosial.",
      "Banyak pemilik bisnis menunda rebranding karena takut prosesnya rumit dan memakan waktu. Padahal dengan alur brief yang ringkas, proses perancangan bisa terukur sejak hari pertama.",
      "Sebelum memulai diskusi dengan studio desain, siapkan 3 hal utama: (1) profil pembeli utama Anda, (2) 2–3 merek pembanding di kelas yang Anda tuju, dan (3) daftar aset prioritas seperti logo, kemasan, atau konten kampanye.",
    ],
  },
  {
    id: "art-02",
    slug: "psikologi-warna-kemasan-fnb",
    title: "Psikologi Warna Kemasan F&B: Cara Menonjol Tanpa Terlihat Ramai",
    category: "Packaging",
    excerpt:
      "Strategi memadukan warna hangat, ruang lega (whitespace), dan tipografi agar produk F&B langsung menarik perhatian.",
    readMinutes: 4,
    publishedAt: "2026-11-28",
    authorName: "Raka Pratama · Senior Brand Designer",
    content: [
      "Kesalahan paling umum pada kemasan UMKM adalah memenuhi seluruh permukaan pouch dengan teks promosi, ikon berlebih, dan banyak font sekaligus.",
      "Terapkan hierarki 3 lapis: Nama Brand sebagai jangkar utama, Varian Rasa sebagai pembeda warna, dan Berat/Keunggulan Singkat di bagian bawah dengan kontras tinggi.",
      "Ruang kosong yang cukup justru membuat produk Anda terasa lebih premium dan mudah dipercaya oleh konsumen usia dewasa.",
    ],
  },
  {
    id: "art-03",
    slug: "sop-dan-revisi-terstruktur-studio-desain",
    title: "Mengapa SOP & Revisi Terstruktur Menyelamatkan Proyek Desain Anda",
    category: "Workflow",
    excerpt:
      "Cara mencegah catatan revisi tenggelam di grup chat dan memastikan serah terima file master berjalan aman bagi kedua pihak.",
    readMinutes: 4,
    publishedAt: "2026-11-20",
    authorName: "Bagus Vilio · Marketing & Project Manager",
    content: [
      "Di alur kerja lama berbasis obrolan chat, catatan revisi sering terlewat, tautan Google Drive hilang, dan klien bingung memantau sejauh mana progres pengerjaan.",
      "Di Efika Creative, setiap proyek melewati persetujuan SOP tertulis dan DP 50% di tautan khusus, lalu seluruh draft versi dan revisi terdokumentasi langsung antara klien dan tim desainer.",
      "Begitu desain disetujui 100% dan pelunasan diverifikasi, akses unduh berkas master (.ZIP, Figma, Google Drive) langsung terbuka aman di Portal Klien.",
    ],
  },
];
