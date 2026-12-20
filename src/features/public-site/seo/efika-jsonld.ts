import { appEnv } from "@/lib/env";

export const STUDIO_FAQ_SCHEMA_ITEMS = [
  {
    q: "Apakah saya perlu membuat akun dulu untuk eksplorasi karya & mulai berdiskusi?",
    a: "Tidak perlu. Seluruh halaman publik Efika Creative bebas diakses tanpa login. Akses Portal Klien baru disiapkan otomatis ketika proyek resmi berjalan.",
  },
  {
    q: "Bagaimana alur pengerjaan & serah terima berkas desain di Efika Creative?",
    a: "Setiap tahap pengerjaan bisa Anda tinjau lewat preview langsung sebelum difinalisasi. Setelah seluruh detail disetujui dan tahap akhir tuntas, seluruh berkas master siap cetak dan digital diserahkan lengkap dalam satu arsip rapi.",
  },
  {
    q: "Apakah proyek yang belum rilis bisa dilindungi dengan NDA?",
    a: "Bisa. Anda cukup mengaktifkan opsi kerahasiaan NDA saat kesepakatan proyek atau dari pengaturan ruang kerja klien. Sistem otomatis menjaga karya Anda agar tetap privat dan tidak dipublikasikan.",
  },
  {
    q: "Bagaimana alur pengajuan revisi agar tidak tercecer di chat?",
    a: "Di ruang kerja klien Efika Creative, catatan revisi Anda langsung terhubung ke tim desainer yang menangani proyek tersebut, sehingga konteks desain terjaga dan riwayat versi terdokumentasi rapi.",
  },
  {
    q: "Di mana saya bisa melihat detail cakupan layanan dan estimasi pengerjaan?",
    a: "Anda bisa membuka halaman Layanan untuk melihat rincian tiap disiplin desain, atau berbincang dengan Efika AI 24/7 untuk menyesuaikan rekomendasi dengan kebutuhan brand Anda.",
  },
];

export function buildEfikaJsonLd() {
  const baseUrl = appEnv.siteUrl.replace(/\/$/, "");

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": `${baseUrl}/#organization`,
        name: "Efika Creative",
        alternateName: ["Efika Creative Studio", "Efika Kreatif"],
        url: baseUrl,
        logo: `${baseUrl}/images/brand/efika-logo-light.png`,
        image: `${baseUrl}/images/figma/hero-showreel-kopi-senja.png`,
        slogan: "Good Journey is By Design",
        description:
          "Efika Creative adalah studio desain independen di Bandung yang merancang Visual Brand Identity, Desain Kemasan Retail, Graphic Design, dan Animasi 2D untuk bisnis bertumbuh di Indonesia.",
        telephone: "+62-813-8267-0872",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Bandung",
          addressRegion: "Jawa Barat",
          addressCountry: "ID",
        },
        areaServed: "ID",
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Layanan Desain Efika Creative",
          itemListElement: [
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Visual Brand Identity",
                description: "Sistem logo, tipografi, palet warna resmi, dan Brand Guidelines.",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Graphic & Packaging Design",
                description: "Desain kemasan retail siap cetak CMYK, visual media sosial, dan collateral brand.",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "2D Animation & Motion",
                description: "Video explainer produk, ilustrasi bergerak, dan animasi karakter kampanye digital.",
              },
            },
          ],
        },
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: "Efika Creative",
        alternateName: "Efika Creative Studio",
        inLanguage: "id-ID",
        publisher: { "@id": `${baseUrl}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${baseUrl}/ai?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${baseUrl}/#faq`,
        mainEntity: STUDIO_FAQ_SCHEMA_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };
}
