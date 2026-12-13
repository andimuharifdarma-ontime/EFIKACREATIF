"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

const SHOWCASE_CARDS = [
  {
    brand: "Kopi Senja Roastery",
    slug: "kopi-senja-roastery",
    cat: "Brand Identity & Kemasan Pouch",
    metric: "+42% shelf recall",
    color: "#FF4632",
    year: "2026",
  },
  {
    brand: "Bloom Skincare",
    slug: "bloom-skincare-essentials",
    cat: "Packaging & 30 Social Kit",
    metric: "Siap cetak CMYK",
    color: "#FF8528",
    year: "2026",
  },
  {
    brand: "Nutrify 2D",
    slug: "nutrify-2d-campaign",
    cat: "2D Animation Explainer 60s",
    metric: "3.2× retensi iklan",
    color: "#0056F3",
    year: "2026",
  },
];

export function HeroSection() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");

  const waUrl = buildWhatsAppUrl(
    "Halo Admin Efika Creative, saya baru membuka website Efika Creative dan ingin konsultasi kebutuhan desain brand kami.",
  );

  function handleAskAi(e: React.FormEvent) {
    e.preventDefault();
    const q = prompt.trim();
    router.push(q ? `/ai?q=${encodeURIComponent(q)}` : "/ai");
  }

  return (
    <section className="mx-auto max-w-[1280px] px-4 pt-10 pb-16 sm:px-6 lg:px-8 lg:pt-16 lg:pb-20">
      <div className="mx-auto max-w-4xl text-center space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-efika-border bg-white px-4 py-1.5 text-xs font-semibold text-efika-secondary shadow-2xs">
          <span className="h-2 w-2 rounded-full bg-efika-coral" />
          Studio Desain Visual Terintegrasi · Eksplorasi Publik 100% Tanpa Login
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-[66px] font-bold tracking-[-0.035em] leading-[1.04] text-efika-ink">
          Wujudkan identitas brand yang{" "}
          <span className="italic font-semibold text-efika-coral">
            menarik &amp; mudah diingat.
          </span>
        </h1>

        <p className="mx-auto max-w-2xl text-base sm:text-lg text-efika-secondary leading-relaxed">
          Visual Brand Identity, Graphic Design &amp; Kemasan, hingga 2D Animation —
          dikerjakan dengan alur SOP transparan, pelacakan progres real-time, dan serah
          terima berkas master yang aman.
        </p>

        <form
          onSubmit={handleAskAi}
          className="mx-auto mt-6 flex max-w-2xl flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-2xl sm:rounded-full border border-efika-border-strong bg-white p-2 shadow-sm transition-shadow focus-within:border-efika-coral focus-within:ring-2 focus-within:ring-efika-coral/15"
        >
          <div className="flex flex-1 items-center gap-2.5 px-3 py-1.5">
            <Sparkles className="h-4.5 w-4.5 shrink-0 text-efika-coral" strokeWidth={1.75} />
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Apa yang kamu butuhkan hari ini? (mis. logo & kemasan kopi)"
              aria-label="Tanya Efika AI tentang kebutuhan desain Anda"
              className="w-full bg-transparent text-sm text-efika-ink placeholder:text-efika-muted focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl sm:rounded-full bg-efika-coral px-5 py-2.5 text-sm font-semibold text-white hover:bg-efika-coral-hover transition-colors cursor-pointer"
          >
            Tanya Efika AI
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-efika-raisin px-6 py-3 text-sm font-semibold text-white hover:bg-[#333336] transition-colors"
          >
            Alur 1: Diskusi via WhatsApp
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </a>
          <Link
            href="/konsultasi"
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-efika-border-strong bg-white px-6 py-3 text-sm font-semibold text-efika-ink hover:bg-efika-linen-soft transition-colors"
          >
            Alur 2: Isi Form Brief Mandiri
          </Link>
        </div>

        <div className="pt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-efika-muted">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-status-success" strokeWidth={1.75} />
            Persetujuan SOP &amp; Opsi NDA
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-efika-coral" strokeWidth={1.75} />
            DP 50% Transparan &amp; Kuitansi PDF
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-4 w-4 text-efika-blue" strokeWidth={1.75} />
            Revisi Langsung ke Tim Desain
          </span>
        </div>
      </div>

      <div className="mt-14 overflow-hidden rounded-[28px] border border-efika-border bg-efika-raisin p-6 sm:p-10 text-white shadow-sm">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold tracking-wider text-efika-orange">
                [ 00 ] STUDIO SHOWCASE · 2026
              </span>
              <span className="inline-flex items-center rounded-full border border-white/15 px-3 py-1 text-[11px] font-medium text-white/75">
                120+ Brand Tumbuh
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-[1.15]">
              Good Journey is By Design.
            </h2>
            <p className="text-sm text-white/75 leading-relaxed">
              Dari UMKM F&amp;B hingga merek retail nasional — setiap aset dirancang terstruktur
              dari riset, draft preview View-Only, hingga berkas master siap cetak.
            </p>
            <div className="grid grid-cols-3 gap-3 border-y border-white/10 py-4 text-left">
              <div>
                <p className="text-lg font-bold text-white tabular-nums">120+</p>
                <p className="text-[11px] text-white/60">Proyek Selesai</p>
              </div>
              <div>
                <p className="text-lg font-bold text-efika-coral tabular-nums">3×</p>
                <p className="text-[11px] text-white/60">Revisi Terarah</p>
              </div>
              <div>
                <p className="text-lg font-bold text-emerald-400 tabular-nums">100%</p>
                <p className="text-[11px] text-white/60">SOP &amp; Guard NDA</p>
              </div>
            </div>
            <Link
              href="/portofolio"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-efika-coral hover:underline"
            >
              Eksplor studi kasus lengkap
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {SHOWCASE_CARDS.map((item) => (
              <Link
                key={item.brand}
                href={`/portofolio/${item.slug}`}
                className="group rounded-2xl border border-white/10 bg-white/[0.04] p-5 flex flex-col justify-between min-h-[190px] transition-all hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.08]"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="h-2.5 w-9 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-[11px] font-medium text-white/45 tabular-nums">
                    {item.year}
                  </span>
                </div>

                <div className="space-y-2 pt-8">
                  <span className="inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white/85">
                    {item.metric}
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-white flex items-center justify-between gap-1">
                      <span>{item.brand}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 transition-opacity" strokeWidth={1.75} />
                    </p>
                    <p className="text-xs text-white/60 leading-snug">{item.cat}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
