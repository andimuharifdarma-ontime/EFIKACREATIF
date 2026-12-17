"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

const EASE_OUT_EXPO: [number, number, number, number] = [0.23, 1, 0.32, 1];

export function StudioClosingSection() {
  const reduced = useReducedMotion();

  return (
    <section
      aria-label="Tentang Efika Creative"
      className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-14 lg:py-32"
    >
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 26, clipPath: "inset(0% 0% 12% 0%)" }}
        whileInView={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)" }}
        viewport={{ once: true, amount: 0.28 }}
        transition={{ duration: 0.72, ease: EASE_OUT_EXPO }}
        className="max-w-[920px] space-y-8"
      >
        <p className="text-2xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.24] tracking-[-0.025em] text-[var(--pub-ink)]">
          Efika Creative merancang identitas merek, kemasan, dan animasi 2D yang{" "}
          <span className="font-editorial-italic text-[#ff4632] text-[1.12em]">
            hangat dan mudah diingat
          </span>{" "}
          — dari Bandung untuk bisnis bertumbuh.
        </p>

        <div className="flex flex-wrap items-center gap-6 text-[15px] font-semibold">
          <Link
            href="/konsultasi"
            className="group inline-flex items-center gap-1.5 text-[var(--pub-ink)] border-b border-[var(--pub-ink)] pb-1 hover:text-[#ff4632] hover:border-[#ff4632] transition-colors"
          >
            <span>Mulai Diskusi Proyek</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          <Link
            href="/ai"
            className="group inline-flex items-center gap-1 text-[var(--pub-secondary)] hover:text-[var(--pub-ink)] transition-colors"
          >
            <span>Tanya Efika AI</span>
            <span className="transition-transform duration-200 group-hover:translate-x-0.5">→</span>
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
