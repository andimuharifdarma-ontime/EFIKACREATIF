"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Play, Sparkles } from "lucide-react";
import { buildWhatsAppUrl, cn } from "@/lib/utils";

const HEADLINE_WORDS = [
  "Identitas",
  "visual,",
  "kemasan",
  "&",
  "animasi",
  "2D",
  "yang",
  "membawa",
  "brand",
  "Anda",
  "melesat.",
];

const SHOWREEL_SLIDES = [
  {
    id: "kopi-senja",
    slug: "kopi-senja-roastery",
    label: "01 · Kopi Senja",
    caption: "Showreel 2026 · Kopi Senja Roastery — Rebranding & Kemasan Pouch",
    tag: "Visual Brand Identity",
    image: "/images/figma/hero-showreel-kopi-senja.png",
  },
  {
    id: "bloom",
    slug: "bloom-skincare-essentials",
    label: "02 · Bloom Skincare",
    caption: "Packaging & Visual System · Bloom Botanical Skincare",
    tag: "Graphic & Packaging",
    image: "/images/figma/pf-bloom-skincare.png",
  },
  {
    id: "nutrify",
    slug: "nutrify-2d-campaign",
    label: "03 · Nutrify 2D",
    caption: "2D Animation Explainer 60s · Nutrify Indonesia",
    tag: "2D Animation & Motion",
    image: "/images/figma/pf-nutrify-2d.png",
  },
];

export function HeroSection() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [activeReel, setActiveReel] = useState(0);
  const [scrollExpand, setScrollExpand] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const ratio = Math.min(1, Math.max(0, window.scrollY / 380));
      setScrollExpand(ratio);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const currentReel = SHOWREEL_SLIDES[activeReel];
  const waUrl = buildWhatsAppUrl(
    "Halo Admin Efika Creative, saya baru membuka website Efika Creative dan ingin konsultasi kebutuhan desain brand kami.",
  );

  function handleAskAi(e: React.FormEvent) {
    e.preventDefault();
    const q = prompt.trim();
    router.push(q ? `/ai?q=${encodeURIComponent(q)}` : "/ai");
  }

  const stageRadius = Math.round(26 - scrollExpand * 14);
  const stageScale = 0.94 + scrollExpand * 0.06;

  return (
    <section className="mx-auto max-w-[1440px] px-5 pt-12 pb-10 sm:px-8 lg:px-[72px] lg:pt-18 lg:pb-14 space-y-10">
      <div className="mx-auto max-w-4xl text-center space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--pub-border)] bg-[var(--pub-surface)] px-4 py-1.5 text-[12px] font-medium text-[var(--pub-secondary)]">
          <span className="h-2 w-2 rounded-full bg-[#ff4632]" />
          Efika Creative Studio · Bandung · Good Journey is By Design
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-[64px] font-bold leading-[1.06] tracking-[-0.035em] text-[var(--pub-ink)]">
          {HEADLINE_WORDS.map((word, idx) => (
            <span
              key={`${word}-${idx}`}
              className="efika-hero-word mr-[0.26em] last:mr-0"
              style={{ animationDelay: `${60 + idx * 42}ms` }}
            >
              {word}
            </span>
          ))}
        </h1>

        <p className="mx-auto max-w-2xl text-[15.5px] sm:text-[17px] leading-[1.6] text-[var(--pub-secondary)]">
          Eksplorasi karya dan estimasi layanan tanpa wajib login. Konsultasi langsung via
          WhatsApp, ajukan brief 2 menit, atau tanya Efika AI 24/7.
        </p>

        <form
          onSubmit={handleAskAi}
          className="mx-auto flex max-w-2xl flex-col gap-2 sm:flex-row sm:items-center rounded-2xl sm:rounded-full border border-[var(--pub-border-strong)] bg-[var(--pub-surface)] p-2 shadow-sm transition-all focus-within:border-[#ff4632]"
        >
          <div className="flex flex-1 items-center gap-2.5 px-3 py-1">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#ff4632]/12 text-[#ff4632]">
              <Sparkles className="h-4 w-4" strokeWidth={2} />
            </span>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Tanya Efika AI (mis. paket logo & kemasan kopi UMKM)..."
              aria-label="Tanya Efika AI tentang kebutuhan desain Anda"
              className="w-full bg-transparent text-sm text-[var(--pub-ink)] placeholder:text-[var(--pub-muted)] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl sm:rounded-full bg-[var(--pub-pill-bg)] px-5 text-[13.5px] font-semibold text-[var(--pub-pill-ink)] transition-transform active:scale-95 cursor-pointer"
          >
            <span>Tanya Efika AI</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="efika-split-cta inline-flex items-center transition-transform"
          >
            <span className="inline-flex h-11 items-center rounded-full bg-[#ff4632] px-6 text-[13.5px] font-semibold text-white">
              Chat WhatsApp Studio
            </span>
            <span className="efika-split-orb -ml-1 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--pub-pill-bg)] text-[var(--pub-pill-ink)]">
              <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
            </span>
          </a>

          <Link
            href="/konsultasi"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--pub-border-strong)] bg-[var(--pub-surface)] px-5 text-[13.5px] font-semibold text-[var(--pub-ink)] hover:border-[#ff4632] transition-colors"
          >
            <span>Ajukan Brief Mandiri</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </Link>
        </div>
      </div>

      <div
        ref={stageRef}
        className="mx-auto w-full transition-transform duration-200 ease-out"
        style={{ transform: `scale(${stageScale})` }}
      >
        <div
          className="overflow-hidden border border-[var(--pub-border)] bg-[#141416] shadow-xl transition-[border-radius] duration-200"
          style={{ borderRadius: `${stageRadius}px` }}
        >
          <div className="relative h-[300px] sm:h-[440px] lg:h-[540px] w-full overflow-hidden">
            <img
              key={currentReel.id}
              src={currentReel.image}
              alt={currentReel.caption}
              className="h-full w-full object-cover transition-all duration-500"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />

            <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 text-[11.5px] font-semibold text-white backdrop-blur-md">
                {currentReel.tag}
              </span>
              <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 p-1 backdrop-blur-md">
                {SHOWREEL_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveReel(idx)}
                    className={cn(
                      "rounded-full px-3 py-1 text-[11.5px] font-semibold transition-all cursor-pointer",
                      activeReel === idx
                        ? "bg-[#ff4632] text-white"
                        : "text-white/75 hover:text-white",
                    )}
                  >
                    {slide.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#141416] px-6 py-4 text-white">
            <span className="inline-flex items-center gap-2.5 text-[13.5px] font-semibold">
              <Play className="h-3.5 w-3.5 fill-[#ff4632] text-[#ff4632]" />
              {currentReel.caption}
            </span>
            <Link
              href={`/portofolio/${currentReel.slug}`}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#ff8528] hover:underline"
            >
              <span>Buka Studi Kasus</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
