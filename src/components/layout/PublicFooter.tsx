"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Clock } from "lucide-react";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { buildWhatsAppUrl } from "@/lib/utils";

const DIRECTORY = [
  { num: "01", label: "Katalog Layanan", href: "/layanan" },
  { num: "02", label: "Portofolio Karya", href: "/portofolio" },
  { num: "03", label: "Artikel & Strategi", href: "/artikel" },
  { num: "04", label: "Efika AI 24/7", href: "/ai" },
  { num: "05", label: "Portal Klien & Tim", href: "/login" },
];

export function PublicFooter() {
  const [wibTime, setWibTime] = useState("--:--");
  const [studioOpen, setStudioOpen] = useState(true);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone: "Asia/Jakarta",
      }).format(now);
      const hourStr = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        hour12: false,
        timeZone: "Asia/Jakarta",
      }).format(now);
      const hour = Number(hourStr);
      setWibTime(formatted);
      setStudioOpen(hour >= 9 && hour < 18);
    };

    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const waUrl = buildWhatsAppUrl(
    "Halo Admin Efika Creative, saya tertarik mendiskusikan proyek brand bersama tim Efika Creative.",
  );

  return (
    <footer className="bg-[#111113] text-[#faf8f5] border-t border-white/10">
      <div className="mx-auto max-w-[1440px] px-5 pt-16 pb-12 sm:px-8 lg:px-[72px] lg:pt-20 space-y-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[11.5px] font-semibold tracking-wider uppercase text-[#ff8528]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff4632]" />
              Efika Creative Studio · Bandung
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08]">
              Sedang menyiapkan cerita baru untuk brand Anda?
            </h2>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="efika-split-cta inline-flex items-center transition-transform"
              >
                <span className="inline-flex h-12 items-center rounded-full bg-[#faf8f5] px-6 text-[14px] font-bold text-[#111113]">
                  Mari Berdiskusi
                </span>
                <span className="efika-split-orb -ml-1 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#ff4632] text-white">
                  <ArrowUpRight className="h-4.5 w-4.5" strokeWidth={2.2} />
                </span>
              </a>
              <Link
                href="/konsultasi"
                className="inline-flex h-12 items-center rounded-full border border-white/15 bg-white/5 px-5 text-[13.5px] font-semibold text-white hover:bg-white/10 transition-colors"
              >
                Kirim Brief Singkat
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[20px] border border-white/12 bg-white/[0.04] p-5 backdrop-blur-md space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-white/70">
                  <Clock className="h-3.5 w-3.5 text-[#ff8528]" strokeWidth={2} />
                  Waktu Studio · Bandung (WIB / GMT+7)
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-2.5 py-1 text-[11px] font-semibold text-white/90">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      studioOpen ? "bg-emerald-400" : "bg-[#ff8528]"
                    }`}
                  />
                  {studioOpen ? "Studio Aktif" : "Efika AI 24/7 Siaga"}
                </span>
              </div>

              <div className="flex items-baseline justify-between border-y border-white/10 py-3">
                <span className="text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-white">
                  {wibTime}
                </span>
                <span className="text-xs text-white/55">Senin – Jumat · 09.00–18.00</span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/70">
                <span>WhatsApp Admin Resmi</span>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#ff4632] hover:underline tabular-nums"
                >
                  +62 813-8267-0872 ↗
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 border-t border-white/10 pt-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <EfikaLogo variant="dark" size="md" />
            <p className="max-w-sm text-sm leading-relaxed text-white/60">
              Good Journey is By Design. Studio desain visual, identitas merek, kemasan retail,
              dan animasi 2D dengan alur SOP transparan untuk bisnis bertumbuh.
            </p>
          </div>

          <div className="md:col-span-4 space-y-1">
            {DIRECTORY.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center justify-between border-b border-white/10 py-2.5 text-sm text-white/80 hover:text-white transition-colors"
              >
                <span className="flex items-center gap-3">
                  <span className="text-[11px] font-bold text-white/35 tabular-nums">
                    {item.num}
                  </span>
                  <span>{item.label}</span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-40 group-hover:opacity-100 group-hover:text-[#ff4632] transition-all" />
              </Link>
            ))}
          </div>

          <div className="md:col-span-3 space-y-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/45">
              Kanal &amp; Akses
            </p>
            <div className="flex flex-col gap-2 text-white/75">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#ff4632] transition-colors"
              >
                WhatsApp Konsultasi ↗
              </a>
              <Link href="/deal/efk-kopi-senja-2026" className="hover:text-[#ff4632] transition-colors">
                Demo Tautan Deal 01B ↗
              </Link>
              <Link href="/client" className="hover:text-[#ff4632] transition-colors">
                Portal Klien ↗
              </Link>
              <Link href="/studio" className="hover:text-[#ff4632] transition-colors">
                Portal Tim Desain ↗
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <p className="text-5xl sm:text-7xl lg:text-[96px] font-bold tracking-[-0.04em] leading-[0.88] text-white/[0.08] select-none">
            efika creative
          </p>
          <p className="text-xs text-white/45">
            © 2026 Efika Creative Studio · Bandung, Indonesia.
          </p>
        </div>
      </div>
    </footer>
  );
}
