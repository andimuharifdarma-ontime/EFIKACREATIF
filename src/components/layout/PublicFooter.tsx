"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Clock, Copy } from "lucide-react";
import { EfikaLogo } from "@/components/ui/EfikaLogo";
import { buildWhatsAppUrl } from "@/lib/utils";

const DIRECTORY = [
  { num: "01", label: "Layanan Studio", href: "/layanan" },
  { num: "02", label: "Portofolio Karya", href: "/portofolio" },
  { num: "03", label: "Artikel & Jurnal", href: "/artikel" },
  { num: "04", label: "Efika AI", href: "/ai" },
  { num: "05", label: "Ajukan Brief", href: "/konsultasi" },
];

const STUDIO_EMAIL = "halo@efikacreative.id";

export function PublicFooter() {
  const [wibTime, setWibTime] = useState("--:--:--");
  const [studioOpen, setStudioOpen] = useState(true);
  const [copiedEmail, setCopiedEmail] = useState(false);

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

  function handleCopyEmail() {
    navigator.clipboard?.writeText(STUDIO_EMAIL);
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  }

  return (
    <footer className="bg-[#111113] text-[#faf8f5] border-t border-white/10">
      <div className="mx-auto max-w-[1440px] px-5 pt-20 pb-10 sm:px-8 lg:px-[72px] lg:pt-24 space-y-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#ff8528]">
              [ Studio Bandung ] · Good Journey is By Design
            </p>
            <h2 className="text-4xl sm:text-5xl lg:text-[60px] font-bold tracking-[-0.035em] leading-[1.04]">
              Punya cerita brand yang siap{" "}
              <span className="font-editorial-italic text-[#ff8528] text-[1.12em]">
                berkolaborasi?
              </span>
            </h2>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/konsultasi" className="efika-split-cta inline-flex items-center">
                <span className="inline-flex h-12 items-center rounded-full bg-[#faf8f5] px-6 text-[14px] font-bold text-[#111113]">
                  Mulai Proyek
                </span>
                <span className="efika-split-orb -ml-1 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#ff4632] text-white">
                  <ArrowUpRight className="h-4.5 w-4.5" strokeWidth={2.2} />
                </span>
              </Link>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 text-[13.5px] font-semibold text-white hover:bg-white/10 transition-colors"
              >
                <span>Chat WhatsApp Studio</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
              </a>
            </div>
          </div>

          {/* Live Bandung Clock + One-Click Email Copy (ATM Kretya / Keitoto) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="rounded-[20px] border border-white/12 bg-white/[0.03] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-white/65">
                  <Clock className="h-3.5 w-3.5 text-[#ff8528]" strokeWidth={2} />
                  Waktu Lokal · Bandung (WIB)
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-white/85">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      studioOpen ? "bg-emerald-400" : "bg-[#ff8528]"
                    }`}
                  />
                  {studioOpen ? "Studio Aktif" : "Di Luar Jam Kerja"}
                </span>
              </div>

              <div className="flex items-baseline justify-between border-y border-white/10 py-3">
                <span className="text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-white">
                  {wibTime}
                </span>
                <span className="text-xs text-white/50">Senin – Jumat · 09.00–18.00</span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-white/60">{STUDIO_EMAIL}</span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/6 px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-white/12 transition-colors cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      <span>Email Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Salin Email</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 border-t border-white/10 pt-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <EfikaLogo variant="dark" size="md" />
            <p className="max-w-sm text-sm leading-relaxed text-white/55">
              Studio desain independen di Bandung untuk identitas merek, kemasan retail, dan
              animasi 2D yang dirancang penuh pertimbangan.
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
                <ArrowUpRight className="h-3.5 w-3.5 opacity-40 group-hover:opacity-100 group-hover:text-[#ff4632] transition-[opacity,color]" />
              </Link>
            ))}
          </div>

          <div className="md:col-span-3 space-y-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/40">
              Kontak &amp; Akses
            </p>
            <div className="flex flex-col gap-2.5 text-white/75">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#ff4632] transition-colors tabular-nums"
              >
                +62 813-8267-0872 ↗
              </a>
              <Link href="/login" className="hover:text-[#ff4632] transition-colors">
                Masuk Ruang Kerja (Login) →
              </Link>
            </div>
          </div>
        </div>

        {/* Monumental Edge-to-Edge Fading Studio Wordmark */}
        <div className="border-t border-white/10 pt-8 space-y-4">
          <p className="efika-wordmark-fade text-center text-[13vw] sm:text-[11.5vw] lg:text-[136px] font-bold tracking-[-0.045em] leading-[0.88] select-none">
            efika creative
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/40">
            <span>© 2026 Efika Creative Studio · Bandung, Indonesia.</span>
            <span>Visual Brand Identity · Packaging · 2D Motion</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
