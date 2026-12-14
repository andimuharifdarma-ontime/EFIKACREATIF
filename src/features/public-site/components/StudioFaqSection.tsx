"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    q: "Apakah saya harus mendaftar akun dulu untuk melihat harga & konsultasi?",
    a: "Tidak perlu. Seluruh website publik Efika Creative 100% bebas login. Akun Portal Klien baru dibuat otomatis oleh sistem tepat setelah kesepakatan deal dan verifikasi DP 50%.",
  },
  {
    q: "Bagaimana skema pembayaran & perlindungan keamanan berkas master?",
    a: "Pembayaran dilakukan bertahap: DP 50% di awal setelah persetujuan SOP, dan pelunasan 50% saat desain selesai 100%. Selama masa pengerjaan Anda dapat meninjau draft lewat Preview View-Only Figma/Drive, dan berkas Master (.ZIP, AI, PDF CMYK) terbuka otomatis pasca-lunas.",
  },
  {
    q: "Apakah proyek yang belum rilis bisa dilindungi dengan NDA?",
    a: "Bisa. Anda cukup mencentang Opsi NDA (NFR-06) di Tautan Khusus penawaran atau di menu Profil Portal Klien. Sistem otomatis mengunci karya tersebut agar tidak pernah dipublikasikan ke Portofolio Publik.",
  },
  {
    q: "Bagaimana alur pengajuan revisi agar tidak tercecer di chat?",
    a: "Di Portal Klien (menu File & Revisi), catatan revisi Anda langsung terhubung ke Portal Tim Desain tanpa melalui perantara Admin, sehingga eksekusi jauh lebih cepat dan riwayat versi terdokumentasi rapi.",
  },
  {
    q: "Berapa lama estimasi pengerjaan logo, kemasan, atau animasi 2D?",
    a: "Paket Konten Media Sosial rata-rata 7–10 hari kerja, Desain Kemasan 10–14 hari kerja, Visual Brand Identity 14–21 hari kerja, dan Animasi 2D Explainer 14–18 hari kerja.",
  },
];

export function StudioFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-[72px] lg:py-20">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <span className="inline-flex rounded-full border border-[var(--pub-border)] px-3 py-1 text-[11.5px] font-semibold tracking-wider uppercase text-[var(--pub-muted)]">
            FAQ Studio
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-[1.12] text-[var(--pub-ink)]">
            Pertanyaan yang paling sering ditanyakan klien.
          </h2>
          <p className="text-[14.5px] leading-[1.6] text-[var(--pub-secondary)]">
            Masih ada detail khusus seputar brief, tenggat, atau paket bundling? Tanya langsung
            Efika AI 24/7 atau hubungi tim kami.
          </p>
          <div className="pt-2">
            <Link
              href="/ai"
              className="group inline-flex items-center gap-2 text-[14px] font-semibold text-[#ff4632] hover:underline"
            >
              <span>Tanya Efika AI 24/7</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 border-t border-[var(--pub-border)]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="border-b border-[var(--pub-border)]">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left cursor-pointer"
                >
                  <span className="text-[16px] sm:text-[17px] font-semibold text-[var(--pub-ink)]">
                    {item.q}
                  </span>
                  <span
                    className={cn(
                      "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--pub-border)] text-[var(--pub-ink)] transition-transform duration-300",
                      isOpen && "rotate-45 border-[#ff4632] bg-[#ff4632] text-white",
                    )}
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} />
                  </span>
                </button>

                <div className="efika-accordion-content" data-open={isOpen}>
                  <div className="efika-accordion-inner">
                    <p className="pb-5 pr-8 text-[14.5px] leading-[1.65] text-[var(--pub-secondary)]">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
