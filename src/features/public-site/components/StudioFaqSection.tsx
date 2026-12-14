"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollReveal } from "./ScrollReveal";

const FAQ_ITEMS = [
  {
    q: "Apakah saya perlu membuat akun dulu untuk eksplorasi karya & mulai berdiskusi?",
    a: "Tidak perlu. Seluruh halaman publik Efika Creative bebas diakses tanpa login. Akses Portal Klien baru disiapkan otomatis ketika proyek resmi berjalan.",
  },
  {
    q: "Bagaimana alur pengerjaan & serah terima berkas desain di Efika?",
    a: "Setiap tahap pengerjaan bisa Anda tinjau lewat preview langsung sebelum difinalisasi. Setelah seluruh detail disetujui dan tahap akhir tuntas, seluruh berkas master siap cetak & digital diserahkan lengkap dalam satu arsip rapi.",
  },
  {
    q: "Apakah proyek yang belum rilis bisa dilindungi dengan NDA?",
    a: "Bisa. Anda cukup mengaktifkan opsi kerahasiaan NDA saat kesepakatan proyek atau dari pengaturan ruang kerja klien. Sistem otomatis menjaga karya Anda agar tetap privat dan tidak dipublikasikan.",
  },
  {
    q: "Bagaimana alur pengajuan revisi agar tidak tercecer di chat?",
    a: "Di ruang kerja klien, catatan revisi Anda langsung terhubung ke tim desainer yang menangani proyek tersebut, sehingga konteks desain terjaga dan riwayat versi terdokumentasi rapi.",
  },
  {
    q: "Di mana saya bisa melihat detail cakupan layanan dan estimasi pengerjaan?",
    a: "Anda bisa membuka halaman Layanan untuk melihat rincian tiap disiplin desain, atau berbincang dengan Efika AI 24/7 untuk menyesuaikan rekomendasi dengan kebutuhan brand Anda.",
  },
];

export function StudioFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-[72px] lg:py-24">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        <ScrollReveal className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <p className="text-[12.5px] font-semibold text-[#ff4632]">Tanya Jawab</p>
          <h2 className="text-3xl sm:text-[38px] font-bold tracking-[-0.025em] leading-[1.12] text-[var(--pub-ink)]">
            Hal yang sering ditanyakan sebelum mulai berkolaborasi.
          </h2>
          <p className="text-[14.5px] leading-[1.6] text-[var(--pub-secondary)]">
            Masih ada pertanyaan seputar proses kreatif, tenggat, atau kebutuhan khusus brand
            Anda? Tanya Efika AI kapan saja.
          </p>
          <div className="pt-2">
            <Link
              href="/ai"
              className="group inline-flex items-center gap-2 text-[14px] font-semibold text-[#ff4632] hover:underline"
            >
              <span>Tanya Efika AI</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </ScrollReveal>

        <ScrollReveal className="lg:col-span-7 border-t border-[var(--pub-border)]">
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
        </ScrollReveal>
      </div>
    </section>
  );
}
