-- ============================================================
-- Efika Creative Platform — Seed Data (Matches Figma v7.0 Demo)
-- ============================================================

insert into public.services (slug, code, name, tagline, description, deliverables, base_price, estimated_days)
values
  (
    'visual-brand-identity',
    'SVC-01',
    'Visual Brand Identity',
    'Bangun identitas merek yang tajam, hangat, dan mudah diingat.',
    'Perancangan logo strategis, sistem tipografi, palet warna, brand guideline, hingga aplikasi kemasan retail.',
    array['Logo Utama & Variasi', 'Brand Guideline PDF', 'Palet Warna & Tipografi', 'Mockup Kemasan & Stationery'],
    4500000,
    14
  ),
  (
    'graphic-design',
    'SVC-02',
    'Graphic Design & Kemasan',
    'Visual kampanye & kemasan yang menonjol di rak maupun media sosial.',
    'Desain kemasan produk siap cetak (CMYK), konten media sosial terstruktur, katalog produk, dan materi promosi.',
    array['Desain Kemasan Siap Cetak', 'Template Konten Sosial Media', 'File Master AI / EPS / PDF', 'Panduan Cetak'],
    2500000,
    10
  ),
  (
    '2d-animation',
    'SVC-03',
    '2D Animation & Motion',
    'Ceritakan produk Anda lewat animasi 2D yang atraktif & komunikatif.',
    'Motion explainer produk, bumper brand, video kampanye reels/TikTok, dan karakter ilustrasi 2D kustom.',
    array['Storyboard & Script Visual', 'Ilustrasi Karakter 2D', 'Video Full HD & Rasio 9:16', 'Audio Mixing & Subtitle'],
    6000000,
    21
  )
on conflict (slug) do nothing;

insert into public.portfolios (slug, title, client_brand, industry, service_category, year, summary, challenge, solution, is_published)
values
  (
    'kopi-senja-roastery',
    'Rebranding & Kemasan Kopi Senja Roastery',
    'Kopi Senja Roastery',
    'F&B',
    'Visual Brand Identity',
    2026,
    'Transformasi identitas kopi lokal menjadi brand artisanal hangat yang siap masuk rak retail modern.',
    'Kemasan lama kurang menonjol di rak ritel dan belum memiliki sistem warna varian rasa yang konsisten.',
    'Membangun logomark geometris hangat, tipografi editorial, serta sistem kemasan pouch 250g & 1kg yang kontras.',
    true
  ),
  (
    'bloom-skincare-essentials',
    'Identitas Visual & Kampanye Bloom Skincare',
    'Bloom Skincare',
    'Fashion & Beauty',
    'Graphic Design & Kemasan',
    2026,
    'Sistem visual perawatan kulit natural yang bersih, menenangkan, dan ramah audiens dewasa.',
    'Feed media sosial dan label botol belum memiliki hierarki informasi bahan aktif yang mudah dipindai.',
    'Menyusun layout tipografi bersih, palet linen-botanical, dan 30 template kampanye peluncuran produk.',
    true
  ),
  (
    'dapoer-rasa-nusantara',
    'Rebranding Kemasan Dapoer Rasa Nusantara',
    'Dapoer Rasa',
    'F&B',
    'Graphic Design & Kemasan',
    2025,
    'Modernisasi kemasan bumbu tradisional Indonesia tanpa menghilangkan rasa autentik rumahan.',
    'Label lama terlalu padat teks sehingga pelanggan kesulitan membedakan varian level pedas.',
    'Menggunakan kode warna semantik per varian dan ilustrasi rempah minimalis yang cepat dikenali.',
    true
  ),
  (
    'nutrify-2d-campaign',
    'Explainer 2D Animation Nutrify Health',
    'Nutrify Indonesia',
    'Pendidikan & Kesehatan',
    '2D Animation & Motion',
    2026,
    'Serial video animasi 2D berdurasi 60 detik untuk edukasi nutrisi harian keluarga muda.',
    'Penjelasan manfaat produk terasa kaku dan terlalu teknis jika disampaikan lewat teks panjang.',
    'Merancang karakter 2D ekspresif dengan ritme animasi 24fps yang hangat dan mudah dicerna.',
    true
  )
on conflict (slug) do nothing;

insert into public.articles (slug, title, category, excerpt, content_md, read_minutes, is_published)
values
  (
    'panduan-rebranding-umkm-naik-kelas',
    'Panduan Rebranding UMKM Agar Siap Masuk Retail Modern',
    'Brand Strategy',
    'Kenali 5 indikator kapan brand Anda perlu penyegaran identitas visual serta cara menyiapkan brief yang tepat.',
    E'## Mengapa Rebranding Penting?\n\nIdentitas visual bukan sekadar logo bagus, melainkan cara tercepat calon pembeli menilai kualitas produk Anda dalam 3 detik pertama.\n\n### 3 Hal yang Perlu Disiapkan Sebelum Konsultasi\n1. **Target audiens utama** dan kisaran harga produk.\n2. **Kompetitor utama** di rak atau kanal penjualan Anda.\n3. **Daftar deliverable prioritas** (logo, kemasan, atau konten kampanye).',
    5,
    true
  ),
  (
    'tips-memilih-warna-kemasan-fnb',
    'Psikologi Warna Kemasan F&B: Cara Menonjol Tanpa Terlihat Ramai',
    'Packaging',
    'Strategi memadukan warna hangat, ruang kosong (whitespace), dan tipografi agar produk F&B langsung dilirik.',
    E'## Prinsip Ruang Lega pada Kemasan\n\nKesalahan paling umum pada kemasan UMKM adalah memenuhi seluruh permukaan dengan teks. Gunakan hierarki 3 tingkat: **Nama Brand → Varian Produk → Informasi Kunci**.',
    4,
    true
  ),
  (
    'alur-kerja-studio-desain-transparan',
    'Mengapa Persetujuan SOP & Revisi Terstruktur Menyelamatkan Proyek Desain',
    'Workflow',
    'Cara mencegah revisi tenggelam di grup chat dan memastikan serah terima file master berjalan aman bagi kedua pihak.',
    E'## Transparansi Sejak Hari Pertama\n\nDengan memisahkan tahap **persetujuan SOP & DP 50%**, **tinjau draft view-only**, dan **pembukaan file master setelah lunas 100%**, baik klien maupun studio terlindungi secara adil.',
    4,
    true
  )
on conflict (slug) do nothing;
