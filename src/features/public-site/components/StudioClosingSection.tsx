"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRight } from "lucide-react";

const CLOSING_WORDS: { text: string; accent?: boolean }[] = [
  { text: "Efika" },
  { text: "Creative" },
  { text: "merancang" },
  { text: "identitas" },
  { text: "merek," },
  { text: "kemasan," },
  { text: "dan" },
  { text: "animasi" },
  { text: "2D" },
  { text: "yang" },
  { text: "hangat", accent: true },
  { text: "dan", accent: true },
  { text: "mudah", accent: true },
  { text: "diingat", accent: true },
  { text: "—" },
  { text: "dari" },
  { text: "Bandung" },
  { text: "untuk" },
  { text: "bisnis" },
  { text: "bertumbuh." },
];

function ScrubbedWord({
  word,
  accent,
  progress,
  range,
  reduced,
}: {
  word: string;
  accent?: boolean;
  progress: MotionValue<number>;
  range: [number, number];
  reduced: boolean | null;
}) {
  const opacity = useTransform(progress, range, reduced ? [1, 1] : [0.18, 1]);

  return (
    <motion.span
      style={{ opacity }}
      className={
        accent
          ? "inline-block font-editorial-italic text-[#ff4632] text-[1.12em] mr-[0.26em]"
          : "inline-block mr-[0.26em]"
      }
    >
      {word}
    </motion.span>
  );
}

export function StudioClosingSection() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 84%", "center 46%"],
  });

  return (
    <section
      ref={sectionRef}
      aria-label="Tentang Efika Creative"
      className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-14 lg:py-32"
    >
      <div className="max-w-[920px] space-y-8">
        <p className="text-2xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.26] tracking-[-0.025em] text-[var(--pub-ink)]">
          {CLOSING_WORDS.map((item, idx) => {
            const start = idx / CLOSING_WORDS.length;
            const end = Math.min(1, start + 1.8 / CLOSING_WORDS.length);
            return (
              <ScrubbedWord
                key={`${item.text}-${idx}`}
                word={item.text}
                accent={item.accent}
                progress={scrollYProgress}
                range={[start, end]}
                reduced={reduced}
              />
            );
          })}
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
      </div>
    </section>
  );
}
