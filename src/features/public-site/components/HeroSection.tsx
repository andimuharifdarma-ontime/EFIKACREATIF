"use client";

import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { DirectionAwareDisciplines } from "./interactions/DirectionAwareDisciplines";
import { VanishPromptBar } from "./interactions/VanishPromptBar";
import { InteractiveShowreelStage } from "./InteractiveShowreelStage";

const HERO_WORDS = [
  "Efika",
  "Creative",
  "—",
  "Good",
  "Journey",
  "is",
  "By",
  "Design.",
];

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto max-w-[1440px] px-5 pt-10 pb-10 sm:px-8 lg:px-[72px] lg:pt-[52px] lg:pb-12 space-y-8"
    >
      {/* Asymmetric 2-Column Editorial Hero (Figma P-01 DNA + Direction Aware Selection) */}
      <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
        <div className="max-w-[780px] space-y-4">
          <p className="text-[12.5px] font-semibold text-[#ff4632]">
            Studio Desain Visual · Bandung, Indonesia
          </p>
          <h1
            id="hero-heading"
            className="text-4xl sm:text-5xl lg:text-[58px] font-bold leading-[1.06] tracking-[-0.035em] text-[var(--pub-ink)]"
          >
            {HERO_WORDS.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="efika-hero-word mr-[0.24em] last:mr-0"
                style={{ animationDelay: `${40 + idx * 36}ms` }}
              >
                {word}
              </span>
            ))}
          </h1>

          {/* Aceternity #1: Direction Aware Figma Bounding-Box Discipline Selector */}
          <DirectionAwareDisciplines />
        </div>

        <div className="max-w-[420px] space-y-4">
          <p className="text-[15px] leading-[1.6] text-[var(--pub-secondary)]">
            Identitas visual, kemasan retail, dan animasi 2D yang dirancang rapi untuk membawa
            karakter bisnis Anda lebih mudah dikenali dan dipercaya.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/konsultasi"
              className="efika-split-cta inline-flex items-center"
            >
              <span className="inline-flex h-11 items-center rounded-full bg-[var(--pub-pill-bg)] px-5 text-[13.5px] font-semibold text-[var(--pub-pill-ink)]">
                Mulai Diskusi
              </span>
              <span className="efika-split-orb -ml-1 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#ff4632] text-white">
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
              </span>
            </Link>
            <a
              href="#karya"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--pub-border-strong)] bg-[var(--pub-surface)] px-5 text-[13.5px] font-semibold text-[var(--pub-ink)] hover:border-[#ff4632] transition-colors"
            >
              <span>Lihat Karya</span>
              <ArrowDownRight className="h-4 w-4" strokeWidth={2} />
            </a>
          </div>
        </div>
      </div>

      {/* Aceternity #2: Placeholders & Vanish Input for Efika AI */}
      <VanishPromptBar />

      {/* Aceternity #3: Container Scroll 3D-to-Flat Interactive Studio Showreel */}
      <InteractiveShowreelStage />
    </section>
  );
}
