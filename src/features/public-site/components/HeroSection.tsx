"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { InteractiveShowreelStage } from "./InteractiveShowreelStage";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto max-w-[1440px] px-5 pt-4 pb-16 sm:px-8 lg:px-14 lg:pt-6 lg:pb-24 space-y-6"
    >
      {/* Ultra-Minimal Top Strip — Leaves ~70% of Viewport for Visual Craft */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <h1
          id="hero-heading"
          className="text-4xl sm:text-5xl lg:text-[64px] font-bold leading-[1.02] tracking-[-0.035em] text-[var(--pub-ink)]"
        >
          <span className="sr-only">Efika Creative — </span>
          Good Journey is{" "}
          <span className="font-editorial-italic text-[#ff4632] text-[1.12em]">
            By Design.
          </span>
        </h1>

        <div className="flex flex-wrap items-center justify-between gap-4 lg:flex-col lg:items-end lg:gap-1">
          <p className="text-[13.5px] text-[var(--pub-secondary)]">
            Efika Creative · Bandung — Brand, Kemasan &amp; Animasi 2D
          </p>
          <Link
            href="/konsultasi"
            className="group inline-flex items-center gap-1 text-[13.5px] font-semibold text-[var(--pub-ink)] hover:text-[#ff4632] transition-colors"
          >
            <span>Diskusi Proyek</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={2}
            />
          </Link>
        </div>
      </div>

      {/* Pure Full-Bleed Visual Showcase — Immediately Dominant Above the Fold */}
      <InteractiveShowreelStage />
    </section>
  );
}
