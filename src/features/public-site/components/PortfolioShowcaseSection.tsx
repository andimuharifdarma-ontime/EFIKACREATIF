"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollReveal } from "./ScrollReveal";

const FEATURED_WORKS = [
  {
    slug: "kopi-senja-roastery",
    title: "Kopi Senja Roastery",
    subtitle: "Brand Identity & Kemasan · F&B · 2026",
    image: "/images/figma/hero-showreel-kopi-senja.png",
  },
  {
    slug: "bloom-skincare-essentials",
    title: "Bloom Botanical Skincare",
    subtitle: "Packaging & Visual System · Kecantikan · 2026",
    image: "/images/figma/pf-bloom-skincare.png",
  },
  {
    slug: "dapoer-rasa-nusantara",
    title: "Dapoer Rasa Nusantara",
    subtitle: "Label Kemasan & Identitas · F&B · 2025",
    image: "/images/figma/pf-dapoer-rasa.png",
  },
  {
    slug: "nutrify-2d-campaign",
    title: "Nutrify 2D Campaign",
    subtitle: "2D Animation & Social Media · Kesehatan · 2026",
    image: "/images/figma/pf-nutrify-2d.png",
  },
];

function FocusPortfolioCard({
  work,
  isOffsetCol,
  isFocused,
  isDimmed,
  onFocusEnter,
  onFocusLeave,
}: {
  work: (typeof FEATURED_WORKS)[number];
  isOffsetCol: boolean;
  isFocused: boolean;
  isDimmed: boolean;
  onFocusEnter: () => void;
  onFocusLeave: () => void;
}) {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  return (
    <div
      className={cn(
        isOffsetCol && "efika-portfolio-offset md:mt-10",
        "transition-[opacity,transform,filter] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]",
        isDimmed && "lg:opacity-55 lg:scale-[0.985] lg:blur-[1px]",
      )}
    >
      <ScrollReveal variant="scale">
        <Link
          href="/portofolio"
          onPointerEnter={onFocusEnter}
          onPointerLeave={onFocusLeave}
          onFocus={onFocusEnter}
          onBlur={onFocusLeave}
          className="group flex flex-col gap-3.5"
        >
          <div
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
            }}
            className="relative h-[280px] sm:h-[380px] w-full overflow-hidden rounded-[22px] border border-[var(--pub-border)] bg-[var(--pub-surface-soft)] lg:cursor-none"
          >
            <img
              src={work.image}
              alt={`${work.title} — ${work.subtitle} oleh Efika Creative`}
              className="efika-scroll-img-parallax h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.04]"
            />

            {/* Custom Magnetic Cursor Badge */}
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none hidden lg:inline-flex items-center gap-1.5 absolute z-20 rounded-full bg-[#ff4632] px-4 py-2 text-[12.5px] font-semibold text-white shadow-xl transition-opacity duration-150",
                isFocused ? "opacity-100" : "opacity-0",
              )}
              style={{
                left: 0,
                top: 0,
                transform: `translate3d(${pos.x - 58}px, ${pos.y - 20}px, 0) scale(${isFocused ? 1 : 0.92})`,
                transition: "transform 90ms ease-out, opacity 150ms ease",
              }}
            >
              <span>Lihat Kasus</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.2} />
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 px-0.5">
            <div className="min-w-0 space-y-0.5">
              <h3 className="truncate text-[19px] font-bold text-[var(--pub-ink)] group-hover:text-[#ff4632] transition-colors">
                {work.title}
              </h3>
              <p className="truncate text-[13px] text-[var(--pub-muted)]">{work.subtitle}</p>
            </div>
            <ArrowUpRight
              className="h-[18px] w-[18px] shrink-0 text-[#ff4632] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={2}
            />
          </div>
        </Link>
      </ScrollReveal>
    </div>
  );
}

export function PortfolioShowcaseSection() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <section
      id="karya"
      aria-labelledby="portfolio-heading"
      className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-[72px] lg:py-24 space-y-10"
    >
      <ScrollReveal>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-[780px] space-y-1.5">
            <p className="text-[12.5px] font-semibold text-[#ff4632]">Karya Pilihan Studio</p>
            <h2
              id="portfolio-heading"
              className="text-3xl sm:text-[38px] font-bold tracking-[-0.025em] leading-[1.12] text-[var(--pub-ink)]"
            >
              Portofolio lintas industri F&amp;B, Kecantikan, hingga Edukasi.
            </h2>
          </div>

          <Link
            href="/portofolio"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--pub-border-strong)] bg-[var(--pub-surface)] px-5 py-2.5 text-[13.5px] font-semibold text-[var(--pub-ink)] hover:border-[#ff4632] transition-colors"
          >
            <span>Lihat Semua Karya</span>
            <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
          </Link>
        </div>
      </ScrollReveal>

      {/* Aceternity #4: Focus Cards 2x2 Gallery */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:items-start">
        {FEATURED_WORKS.map((work, idx) => (
          <FocusPortfolioCard
            key={work.slug}
            work={work}
            isOffsetCol={idx % 2 === 1}
            isFocused={hoveredIdx === idx}
            isDimmed={hoveredIdx !== null && hoveredIdx !== idx}
            onFocusEnter={() => setHoveredIdx(idx)}
            onFocusLeave={() => setHoveredIdx(null)}
          />
        ))}
      </div>
    </section>
  );
}
