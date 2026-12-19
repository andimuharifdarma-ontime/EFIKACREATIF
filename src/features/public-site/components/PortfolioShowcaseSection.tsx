"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { GalleryPrintFrame } from "./motion/GalleryPrintFrame";
import { Gallery3DStageSlot } from "./motion/Gallery3DStageSlot";
import { ArtworkDetailModal, type GalleryArtwork } from "./ArtworkDetailModal";

const EXHIBITION_WORKS: GalleryArtwork[] = [
  {
    id: "bloom",
    title: "Bloom Botanical",
    discipline: "Packaging & Visual System",
    year: "2026",
    image: "/images/figma/pf-bloom-skincare.webp",
    note: "Palet botani tenang dengan ruang napas lega untuk lini perawatan kulit modern.",
    deliverables: ["Identitas Visual", "Kemasan Botol & Box", "Panduan Warna SKU"],
  },
  {
    id: "brand-book",
    title: "Efika Brand Guidelines",
    discipline: "Editorial & Identity Book",
    year: "2026",
    image: "/images/figma/editorial-brand-book.webp",
    note: "Sistem panduan merek cetak di atas kertas uncoated hangat untuk menjaga konsistensi brand.",
    deliverables: ["Brand Book Cetak", "Sistem Tipografi", "Stationery Kit"],
  },
  {
    id: "kawi-tea",
    title: "Kawi Artisanal Tea",
    discipline: "Packaging Craft",
    year: "2026",
    image: "/images/figma/editorial-packaging-craft.webp",
    note: "Kemasan kaleng keramik dan kotak kertas linen emboss dengan tipografi kontras tenang yang terasa berkelas.",
    deliverables: ["Struktur Kemasan", "Tipografi Label", "Art Direction Foto"],
  },
  {
    id: "dapoer-rasa",
    title: "Dapoer Rasa Nusantara",
    discipline: "Retail Packaging",
    year: "2025",
    image: "/images/figma/pf-dapoer-rasa.webp",
    note: "Kode warna varian rasa tegas dan ilustratif yang akrab bagi konsumen ritel Indonesia.",
    deliverables: ["Label Kemasan CMYK", "Ilustrasi Varian", "Collateral Retail"],
  },
  {
    id: "nutrify-2d",
    title: "Nutrify 2D Campaign",
    discipline: "2D Animation & Motion",
    year: "2026",
    image: "/images/figma/pf-nutrify-2d.webp",
    note: "Narasi karakter ekspresif yang menyederhanakan edukasi nutrisi jadi konten digital memikat.",
    deliverables: ["Desain Karakter 2D", "Storyboard", "Video Explainer 60 Detik"],
  },
  {
    id: "kopi-senja-collateral",
    title: "Kopi Senja Stationery & Collateral",
    discipline: "Visual Brand Identity",
    year: "2026",
    image: "/images/figma/pf-luna-studio.webp",
    note: "Sistem identitas cetak terpadu mulai dari panduan merek, kemasan cup, totebag kanvas, hingga kartu nama bertekstur.",
    deliverables: ["Brand Guidelines Book", "Packaging Cup & Totebag", "Stationery & Kartu Nama"],
  },
];

function GalleryPiece({
  work,
  aspectClass,
  delay = 0,
  isDimmed,
  onEnter,
  onLeave,
  onOpen,
}: {
  work: GalleryArtwork;
  aspectClass: string;
  delay?: number;
  isDimmed: boolean;
  onEnter: () => void;
  onLeave: () => void;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      className={cn(
        "group block w-full text-left space-y-3 cursor-pointer transition-opacity duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]",
        isDimmed && "lg:opacity-55",
      )}
    >
      <GalleryPrintFrame
        cursorLabel="Lihat ↗"
        disableScrollPitch
        delay={delay}
        className={cn("w-full bg-[var(--pub-surface-soft)]", aspectClass)}
      >
        <img
          src={work.image}
          alt={`${work.title} — ${work.discipline} oleh Efika Creative`}
          loading="lazy"
          decoding="async"
          className="efika-scroll-img-parallax h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.035]"
        />
      </GalleryPrintFrame>

      {/* Museum-plaque caption only: Title left, Discipline · Year right */}
      <div className="flex items-baseline justify-between gap-4 px-0.5">
        <h3 className="text-[16.5px] sm:text-[18px] font-semibold tracking-tight text-[var(--pub-ink)] group-hover:text-[#ff4632] transition-colors">
          {work.title}
        </h3>
        <span className="shrink-0 text-[12.5px] text-[var(--pub-muted)] tabular-nums">
          {work.discipline} · {work.year}
        </span>
      </div>
    </button>
  );
}

export function PortfolioShowcaseSection() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selected, setSelected] = useState<GalleryArtwork | null>(null);

  return (
    <section
      id="karya"
      aria-labelledby="portfolio-heading"
      className="mx-auto max-w-[1440px] overflow-x-clip px-5 py-14 sm:px-8 lg:px-14 lg:py-24 space-y-12 lg:space-y-16"
    >
      <div className="flex items-baseline justify-between gap-4 border-t border-[var(--pub-border)] pt-6">
        <h2
          id="portfolio-heading"
          className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--pub-muted)]"
        >
          Karya Pilihan
        </h2>
        <Link
          href="/portofolio"
          className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--pub-ink)] hover:text-[#ff4632] transition-colors"
        >
          <span>Semua Karya</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
        </Link>
      </div>

      {/* Exhibition Wall — Symmetric 3D Side-Entry, Horizontal Sway & Reversible Tilt */}
      <div className="space-y-14 lg:space-y-24">
        {/* Spread 1: 7:5 Asymmetric (Masuk dari Kiri & Kanan) */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start lg:gap-10">
          <Gallery3DStageSlot direction="left" className="md:col-span-7">
            <GalleryPiece
              work={EXHIBITION_WORKS[0]}
              aspectClass="aspect-[16/11]"
              isDimmed={hoveredId !== null && hoveredId !== EXHIBITION_WORKS[0].id}
              onEnter={() => setHoveredId(EXHIBITION_WORKS[0].id)}
              onLeave={() => setHoveredId(null)}
              onOpen={() => setSelected(EXHIBITION_WORKS[0])}
            />
          </Gallery3DStageSlot>
          <Gallery3DStageSlot direction="right" className="md:col-span-5 md:mt-16">
            <GalleryPiece
              work={EXHIBITION_WORKS[1]}
              aspectClass="aspect-[4/5]"
              delay={0.08}
              isDimmed={hoveredId !== null && hoveredId !== EXHIBITION_WORKS[1].id}
              onEnter={() => setHoveredId(EXHIBITION_WORKS[1].id)}
              onLeave={() => setHoveredId(null)}
              onOpen={() => setSelected(EXHIBITION_WORKS[1])}
            />
          </Gallery3DStageSlot>
        </div>

        {/* Spread 2: Full-Width Cinematic Feature */}
        <Gallery3DStageSlot direction="wide">
          <GalleryPiece
            work={EXHIBITION_WORKS[2]}
            aspectClass="aspect-[16/10] sm:aspect-[21/10]"
            isDimmed={hoveredId !== null && hoveredId !== EXHIBITION_WORKS[2].id}
            onEnter={() => setHoveredId(EXHIBITION_WORKS[2].id)}
            onLeave={() => setHoveredId(null)}
            onOpen={() => setSelected(EXHIBITION_WORKS[2])}
          />
        </Gallery3DStageSlot>

        {/* Spread 3: 5:7 Reversed Asymmetric (Masuk dari Kiri & Kanan) */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start lg:gap-10">
          <Gallery3DStageSlot direction="left" className="md:col-span-5">
            <GalleryPiece
              work={EXHIBITION_WORKS[3]}
              aspectClass="aspect-[4/5]"
              isDimmed={hoveredId !== null && hoveredId !== EXHIBITION_WORKS[3].id}
              onEnter={() => setHoveredId(EXHIBITION_WORKS[3].id)}
              onLeave={() => setHoveredId(null)}
              onOpen={() => setSelected(EXHIBITION_WORKS[3])}
            />
          </Gallery3DStageSlot>
          <Gallery3DStageSlot direction="right" className="md:col-span-7 md:mt-14">
            <GalleryPiece
              work={EXHIBITION_WORKS[4]}
              aspectClass="aspect-[16/10]"
              delay={0.08}
              isDimmed={hoveredId !== null && hoveredId !== EXHIBITION_WORKS[4].id}
              onEnter={() => setHoveredId(EXHIBITION_WORKS[4].id)}
              onLeave={() => setHoveredId(null)}
              onOpen={() => setSelected(EXHIBITION_WORKS[4])}
            />
          </Gallery3DStageSlot>
        </div>

        {/* Spread 4: Centered Editorial Monograph */}
        <Gallery3DStageSlot direction="wide" className="mx-auto max-w-[1040px]">
          <GalleryPiece
            work={EXHIBITION_WORKS[5]}
            aspectClass="aspect-[16/9]"
            isDimmed={hoveredId !== null && hoveredId !== EXHIBITION_WORKS[5].id}
            onEnter={() => setHoveredId(EXHIBITION_WORKS[5].id)}
            onLeave={() => setHoveredId(null)}
            onOpen={() => setSelected(EXHIBITION_WORKS[5])}
          />
        </Gallery3DStageSlot>
      </div>

      <ArtworkDetailModal artwork={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
