"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollReveal } from "./ScrollReveal";

const FEATURED_WORKS = [
  {
    num: "[ 01 ]",
    slug: "kopi-senja-roastery",
    title: "Kopi Senja Roastery",
    discipline: "Visual Brand Identity & Packaging",
    sector: "F&B · 2026",
    hook: "Mengangkat karakter roastery lokal jadi identitas hangat yang langsung mencuri perhatian di rak retail.",
    deliverables: ["Sistem Logo & Tipografi", "Kemasan Pouch 250g & 1kg", "Brand Guidelines Cetak"],
    image: "/images/figma/hero-showreel-kopi-senja.png",
  },
  {
    num: "[ 02 ]",
    slug: "bloom-skincare-essentials",
    title: "Bloom Botanical",
    discipline: "Packaging & Visual System",
    sector: "Kecantikan · 2026",
    hook: "Palet botani tenang dengan hierarki tipografi bersih untuk lini skincare modern.",
    deliverables: ["Struktur Kemasan Botol", "Sistem Warna SKU"],
    image: "/images/figma/pf-bloom-skincare.png",
  },
  {
    num: "[ 03 ]",
    slug: "dapoer-rasa-nusantara",
    title: "Dapoer Rasa Nusantara",
    discipline: "Kemasan Retail & Ilustrasi",
    sector: "Kuliner · 2025",
    hook: "Kode warna varian rasa tegas dan ilustratif yang akrab bagi konsumen ritel Indonesia.",
    deliverables: ["Label Kemasan CMYK", "Ilustrasi Varian Rempah"],
    image: "/images/figma/pf-dapoer-rasa.png",
  },
  {
    num: "[ 04 ]",
    slug: "nutrify-2d-campaign",
    title: "Nutrify 2D Campaign",
    discipline: "2D Animation & Motion",
    sector: "Kesehatan · 2026",
    hook: "Karakter ekspresif dan gerak visual lincah yang membuat edukasi nutrisi mudah dicerna.",
    deliverables: ["Desain Karakter 2D", "Video Explainer 60 Detik"],
    image: "/images/figma/pf-nutrify-2d.png",
  },
];

function MonographCard({
  work,
  heightClass,
  isFocused,
  isDimmed,
  onEnter,
  onLeave,
}: {
  work: (typeof FEATURED_WORKS)[number];
  heightClass: string;
  isFocused: boolean;
  isDimmed: boolean;
  onEnter: () => void;
  onLeave: () => void;
}) {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  return (
    <div
      className={cn(
        "transition-[opacity,transform,filter] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]",
        isDimmed && "lg:opacity-50 lg:scale-[0.985] lg:blur-[1px]",
      )}
    >
      <Link
        href="/portofolio"
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
        onFocus={onEnter}
        onBlur={onLeave}
        className="group flex flex-col gap-3.5"
      >
        <div
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
          }}
          className={cn(
            "relative w-full overflow-hidden rounded-[22px] border border-[var(--pub-border)] bg-[var(--pub-surface-soft)] lg:cursor-none",
            heightClass,
          )}
        >
          <img
            src={work.image}
            alt={`${work.title} — ${work.discipline} oleh Efika Creative`}
            className="efika-scroll-img-parallax h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.04]"
          />
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none hidden lg:inline-flex items-center gap-1.5 absolute z-20 rounded-full bg-[#ff4632] px-4 py-2 text-[12px] font-semibold text-white shadow-xl transition-opacity duration-150",
              isFocused ? "opacity-100" : "opacity-0",
            )}
            style={{
              left: 0,
              top: 0,
              transform: `translate3d(${pos.x - 56}px, ${pos.y - 20}px, 0) scale(${isFocused ? 1 : 0.92})`,
              transition: "transform 90ms ease-out, opacity 150ms ease",
            }}
          >
            <span>Lihat Kasus</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </span>
        </div>

        <div className="flex items-start justify-between gap-3 px-0.5">
          <div className="space-y-1 min-w-0">
            <p className="text-[11.5px] font-semibold text-[#ff4632] tabular-nums">
              {work.num} · {work.sector}
            </p>
            <h3 className="text-[20px] font-bold tracking-tight text-[var(--pub-ink)] group-hover:text-[#ff4632] transition-colors">
              {work.title}
            </h3>
            <p className="text-[13px] text-[var(--pub-muted)]">{work.discipline}</p>
          </div>
          <ArrowUpRight className="mt-1 h-4.5 w-4.5 shrink-0 text-[var(--pub-muted)] group-hover:text-[#ff4632] transition-colors" />
        </div>
      </Link>
    </div>
  );
}

export function PortfolioShowcaseSection() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [lead, ...gridWorks] = FEATURED_WORKS;

  return (
    <section
      id="karya"
      aria-labelledby="portfolio-heading"
      className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-[72px] lg:py-28 space-y-14"
    >
      <ScrollReveal>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-[780px] space-y-3">
            <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#ff4632] tabular-nums">
              [ 03 ] Karya Pilihan Studio
            </p>
            <h2
              id="portfolio-heading"
              className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-[var(--pub-ink)]"
            >
              Cerita visual yang membuat brand tampil{" "}
              <span className="font-editorial-italic text-[#ff4632] text-[1.12em]">
                berkarakter.
              </span>
            </h2>
          </div>

          <Link
            href="/portofolio"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--pub-border-strong)] bg-[var(--pub-surface)] px-5 py-2.5 text-[13.5px] font-semibold text-[var(--pub-ink)] hover:border-[#ff4632] transition-colors"
          >
            <span>Lihat Semua Karya</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </Link>
        </div>
      </ScrollReveal>

      {/* [ 01 ] Flagship Editorial Feature Spread (ATM Kretya) */}
      <ScrollReveal variant="scale">
        <div
          className={cn(
            "grid grid-cols-1 gap-8 border-t border-[var(--pub-border)] pt-10 lg:grid-cols-12 lg:items-center transition-[opacity,filter] duration-300",
            hoveredIdx !== null && hoveredIdx !== 0 && "lg:opacity-55 lg:blur-[1px]",
          )}
        >
          <Link
            href="/portofolio"
            onPointerEnter={() => setHoveredIdx(0)}
            onPointerLeave={() => setHoveredIdx(null)}
            className="group lg:col-span-7 overflow-hidden rounded-[24px] border border-[var(--pub-border)] bg-[var(--pub-surface-soft)] h-[300px] sm:h-[440px]"
          >
            <img
              src={lead.image}
              alt={`${lead.title} — ${lead.discipline} oleh Efika Creative`}
              className="efika-scroll-img-parallax h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03]"
            />
          </Link>

          <div className="lg:col-span-5 space-y-5 lg:pl-4">
            <p className="text-[12px] font-semibold text-[#ff4632] tabular-nums">
              {lead.num} · {lead.sector} · {lead.discipline}
            </p>
            <h3 className="text-3xl sm:text-[36px] font-bold tracking-[-0.025em] leading-[1.1] text-[var(--pub-ink)]">
              {lead.title}
            </h3>
            <p className="text-[15.5px] leading-[1.65] text-[var(--pub-secondary)]">
              {lead.hook}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {lead.deliverables.map((d) => (
                <span
                  key={d}
                  className="rounded-full border border-[var(--pub-border)] bg-[var(--pub-surface)] px-3 py-1 text-[12px] font-medium text-[var(--pub-secondary)]"
                >
                  {d}
                </span>
              ))}
            </div>
            <div className="pt-2">
              <Link
                href="/portofolio"
                className="inline-flex items-center gap-2 text-[14px] font-semibold text-[var(--pub-ink)] hover:text-[#ff4632] transition-colors"
              >
                <span>Eksplorasi Studi Kasus</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
              </Link>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* [ 02 ] - [ 04 ] Asymmetric Monograph 3-Column Grid (ATM Hatypo varied ratios) */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
        <div className="md:col-span-5">
          <MonographCard
            work={gridWorks[0]}
            heightClass="h-[320px] sm:h-[440px]"
            isFocused={hoveredIdx === 1}
            isDimmed={hoveredIdx !== null && hoveredIdx !== 1}
            onEnter={() => setHoveredIdx(1)}
            onLeave={() => setHoveredIdx(null)}
          />
        </div>
        <div className="md:col-span-4 md:mt-14">
          <MonographCard
            work={gridWorks[1]}
            heightClass="h-[280px] sm:h-[340px]"
            isFocused={hoveredIdx === 2}
            isDimmed={hoveredIdx !== null && hoveredIdx !== 2}
            onEnter={() => setHoveredIdx(2)}
            onLeave={() => setHoveredIdx(null)}
          />
        </div>
        <div className="md:col-span-3 md:mt-6">
          <MonographCard
            work={gridWorks[2]}
            heightClass="h-[280px] sm:h-[380px]"
            isFocused={hoveredIdx === 3}
            isDimmed={hoveredIdx !== null && hoveredIdx !== 3}
            onEnter={() => setHoveredIdx(3)}
            onLeave={() => setHoveredIdx(null)}
          />
        </div>
      </div>
    </section>
  );
}
