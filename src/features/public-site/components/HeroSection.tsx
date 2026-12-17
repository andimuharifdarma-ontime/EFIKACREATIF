"use client";

import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { DirectionAwareDisciplines } from "./interactions/DirectionAwareDisciplines";
import { VanishPromptBar } from "./interactions/VanishPromptBar";
import { InteractiveShowreelStage } from "./InteractiveShowreelStage";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto max-w-[1440px] px-5 pt-8 pb-16 sm:px-8 lg:px-[72px] lg:pt-12 lg:pb-24"
    >
      <div className="efika-rail-shell px-0 sm:px-6 lg:px-10 space-y-10">
        {/* Swiss Wayfinding Header Strip (ATM Hatypo + Kretya) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--pub-border)] pb-4 text-[12px] font-medium text-[var(--pub-muted)]">
          <span className="tabular-nums tracking-wider uppercase">
            <strong className="text-[#ff4632]">[ 01 ]</strong> Studio Desain Visual · Bandung
          </span>
          <span className="inline-flex items-center gap-2 text-[var(--pub-secondary)]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Terbuka untuk kolaborasi brand baru
          </span>
        </div>

        {/* Expressive Oversized Display Lockup (Rethink Sans + Instrument Serif Italic + Coral Inline Glyph) */}
        <div className="space-y-8">
          <h1
            id="hero-heading"
            className="text-[42px] sm:text-[62px] lg:text-[84px] font-bold leading-[0.98] tracking-[-0.04em] text-[var(--pub-ink)]"
          >
            <span className="inline-flex flex-wrap items-center gap-x-3 sm:gap-x-4">
              <span>Efika</span>
              <span
                aria-hidden="true"
                className="inline-flex h-[0.72em] w-[0.72em] items-center justify-center rounded-[12px] sm:rounded-[16px] bg-[#ff4632] text-white align-middle shadow-sm"
              >
                <ArrowUpRight className="h-[0.52em] w-[0.52em]" strokeWidth={2.4} />
              </span>
              <span>Creative</span>
            </span>
            <span className="block mt-1">
              Good Journey is{" "}
              <span className="font-editorial-italic text-[#ff4632] text-[1.12em]">
                By Design.
              </span>
            </span>
          </h1>

          {/* Editorial 2-Column Split: Two-Tone Manifesto + Figma Selector | Calm CTAs */}
          <div className="grid grid-cols-1 gap-8 border-t border-[var(--pub-border)] pt-7 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7 space-y-5">
              <p className="max-w-[640px] text-[18px] sm:text-[21px] font-medium leading-[1.45] tracking-[-0.015em] text-[var(--pub-ink)]">
                Kami membentuk cara brand Anda dilihat, dirasakan, dan diingat.{" "}
                <span className="text-[var(--pub-muted)] font-normal">
                  Dari sistem identitas merek, kemasan retail siap cetak, hingga cerita visual
                  animasi 2D yang hidup.
                </span>
              </p>

              {/* Direction Aware Figma Bounding-Box Discipline Selector */}
              <DirectionAwareDisciplines />
            </div>

            <div className="lg:col-span-5 flex flex-col gap-4 lg:items-end">
              <div className="flex flex-wrap items-center gap-2.5">
                <Link href="/konsultasi" className="efika-split-cta inline-flex items-center">
                  <span className="inline-flex h-12 items-center rounded-full bg-[var(--pub-pill-bg)] px-6 text-[14px] font-semibold text-[var(--pub-pill-ink)]">
                    Mulai Diskusi
                  </span>
                  <span className="efika-split-orb -ml-1 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#ff4632] text-white">
                    <ArrowUpRight className="h-4.5 w-4.5" strokeWidth={2.2} />
                  </span>
                </Link>
                <a
                  href="#karya"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-[var(--pub-border-strong)] bg-[var(--pub-surface)] px-5 text-[13.5px] font-semibold text-[var(--pub-ink)] hover:border-[#ff4632] transition-colors"
                >
                  <span>Lihat Karya</span>
                  <ArrowDownRight className="h-4 w-4" strokeWidth={2} />
                </a>
              </div>
              <p className="text-[12.5px] text-[var(--pub-muted)] lg:text-right">
                Atau tanya langsung Efika AI di bawah untuk eksplorasi awal.
              </p>
            </div>
          </div>
        </div>

        {/* Calm Efika AI Discovery Bar */}
        <VanishPromptBar />

        {/* Pure Editorial 3D-to-Flat Showreel Canvas */}
        <InteractiveShowreelStage />
      </div>
    </section>
  );
}
