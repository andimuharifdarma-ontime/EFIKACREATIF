"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";
import { RebrandingCompareStage } from "./RebrandingCompareStage";

const HERO_WORDS = [
  "Good",
  "Journey",
  "is",
  "By",
  "Design",
  "—",
  "Identitas",
  "visual",
  "yang",
  "membawa",
  "bisnis",
  "Anda",
  "melesat.",
];

export function HeroSection() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");

  const waUrl = buildWhatsAppUrl(
    "Halo Admin Efika Creative, saya tertarik dengan layanan desain visual di website Efika Creative. Boleh konsultasi sebentar?",
  );

  function handleAskAi(e: React.FormEvent) {
    e.preventDefault();
    const q = prompt.trim();
    router.push(q ? `/ai?q=${encodeURIComponent(q)}` : "/ai");
  }

  return (
    <section className="mx-auto max-w-[1440px] px-5 pt-10 pb-10 sm:px-8 lg:px-[72px] lg:pt-[52px] lg:pb-12 space-y-8">
      {/* Asymmetric 2-Column Editorial Hero (Faithful to Figma P-01) */}
      <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
        <div className="max-w-[780px] space-y-3.5">
          <p className="text-[12.5px] font-semibold text-[#ff4632]">
            Efika Creative Studio · Bandung
          </p>
          <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-bold leading-[1.08] tracking-[-0.03em] text-[var(--pub-ink)]">
            {HERO_WORDS.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="efika-hero-word mr-[0.25em] last:mr-0"
                style={{ animationDelay: `${45 + idx * 36}ms` }}
              >
                {word}
              </span>
            ))}
          </h1>
        </div>

        <div className="max-w-[420px] space-y-4">
          <p className="text-[15px] leading-[1.6] text-[var(--pub-secondary)]">
            Jelajahi layanan dan karya kami tanpa perlu buat akun. Konsultasi langsung via
            WhatsApp atau ajukan brief singkat dalam 2 menit.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="efika-split-cta inline-flex items-center transition-transform"
            >
              <span className="inline-flex h-11 items-center rounded-full bg-[#ff4632] px-5 text-[13.5px] font-semibold text-white">
                Chat WhatsApp
              </span>
              <span className="efika-split-orb -ml-1 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--pub-pill-bg)] text-[var(--pub-pill-ink)]">
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
              </span>
            </a>
            <Link
              href="/konsultasi"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--pub-border-strong)] bg-[var(--pub-surface)] px-5 text-[13.5px] font-semibold text-[var(--pub-ink)] hover:border-[#ff4632] transition-colors"
            >
              <span>Ajukan Brief</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </div>

      {/* Full-Width Efika AI Command Bar (Figma P-01) */}
      <form
        onSubmit={handleAskAi}
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-[16px] border border-[var(--pub-border)] bg-[var(--pub-surface)] px-4 py-3.5 transition-colors focus-within:border-[#ff4632]"
      >
        <div className="flex flex-1 items-center gap-3 min-w-0">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#ff4632]/12 text-[#ff4632]">
            <Sparkles className="h-[18px] w-[18px]" strokeWidth={1.9} />
          </span>
          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Apa yang kamu butuhkan hari ini?"
              aria-label="Apa yang kamu butuhkan hari ini?"
              className="w-full bg-transparent text-[15px] font-semibold text-[var(--pub-ink)] placeholder:text-[var(--pub-ink)] focus:outline-none"
            />
            <p className="truncate text-[12.5px] text-[var(--pub-muted)]">
              Contoh: &apos;Butuh desain kemasan kopi&apos; atau &apos;Estimasi paket logo UMKM&apos; · Efika AI 24/7
            </p>
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[var(--pub-pill-bg)] px-[18px] text-[13.5px] font-semibold text-[var(--pub-pill-ink)] transition-transform active:scale-95 cursor-pointer"
        >
          <span>Tanya Efika AI</span>
          <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
        </button>
      </form>

      {/* Tactile Interaction #1: Interactive Before / After Rebranding Slider */}
      <RebrandingCompareStage />
    </section>
  );
}
