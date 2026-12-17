"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { InteractiveShowreelStage } from "./InteractiveShowreelStage";

const EASE_OUT_EXPO: [number, number, number, number] = [0.23, 1, 0.32, 1];

export function HeroSection() {
  const reduced = useReducedMotion();

  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto max-w-[1440px] px-5 pt-4 pb-16 sm:px-8 lg:px-14 lg:pt-6 lg:pb-24 space-y-6"
    >
      {/* Ultra-Minimal Top Strip — Editorial Masked Curtain Reveal */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <h1
          id="hero-heading"
          className="group text-4xl sm:text-5xl lg:text-[64px] font-bold leading-[1.05] tracking-[-0.035em] text-[var(--pub-ink)]"
        >
          <span className="sr-only">Efika Creative — </span>
          <span className="inline-block overflow-hidden align-bottom pb-1">
            <motion.span
              className="inline-block"
              initial={reduced ? false : { y: "105%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 0.62, ease: EASE_OUT_EXPO }}
            >
              Good Journey is&nbsp;
            </motion.span>
          </span>
          <span className="inline-block overflow-hidden align-bottom pb-1">
            <motion.span
              className="inline-flex items-baseline gap-2.5"
              initial={reduced ? false : { y: "105%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 0.68, delay: 0.08, ease: EASE_OUT_EXPO }}
            >
              <span className="font-editorial-italic text-[#ff4632] text-[1.12em]">
                By Design.
              </span>
              {/* Efika 4-Point Coral Spark Signature Mark */}
              <motion.svg
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                initial={reduced ? false : { scale: 0.4, rotate: -45, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ duration: 0.55, delay: 0.24, ease: EASE_OUT_EXPO }}
                className="h-4 w-4 sm:h-5 sm:w-5 self-center text-[#ff4632] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:rotate-90 group-hover:scale-110"
              >
                <path d="M12 1.5C12.9 7.6 16.4 11.1 22.5 12C16.4 12.9 12.9 16.4 12 22.5C11.1 16.4 7.6 12.9 1.5 12C7.6 11.1 11.1 7.6 12 1.5Z" />
              </motion.svg>
            </motion.span>
          </span>
        </h1>

        <motion.div
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.16, ease: EASE_OUT_EXPO }}
          className="flex flex-wrap items-center justify-between gap-4 lg:flex-col lg:items-end lg:gap-1"
        >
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
        </motion.div>
      </div>

      {/* Pure Full-Bleed Visual Showcase — Immediately Dominant Above the Fold */}
      <InteractiveShowreelStage />
    </section>
  );
}
