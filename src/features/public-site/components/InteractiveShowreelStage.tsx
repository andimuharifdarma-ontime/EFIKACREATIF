"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

const SHOWCASE_CHAPTERS = [
  {
    id: "kopi-senja",
    client: "Kopi Senja Roastery",
    discipline: "Brand Identity & Kemasan",
    year: "2026",
    caption: "Tipografi hangat dan proporsi kemasan yang langsung menonjol di rak specialty coffee.",
    image: "/images/figma/hero-showreel-kopi-senja.png",
  },
  {
    id: "bloom-botanical",
    client: "Bloom Botanical",
    discipline: "Packaging & Visual System",
    year: "2026",
    caption: "Palet botani tenang dengan ruang napas lega untuk lini perawatan kulit modern.",
    image: "/images/figma/pf-bloom-skincare.png",
  },
  {
    id: "dapoer-rasa",
    client: "Dapoer Rasa Nusantara",
    discipline: "Kemasan Retail & Ilustrasi",
    year: "2025",
    caption: "Sistem kode warna varian rasa yang tegas dan akrab bagi konsumen ritel Indonesia.",
    image: "/images/figma/pf-dapoer-rasa.png",
  },
  {
    id: "nutrify-2d",
    client: "Nutrify 2D Campaign",
    discipline: "Animasi 2D & Motion Story",
    year: "2026",
    caption: "Narasi karakter ekspresif yang menyederhanakan cerita nutrisi jadi konten memikat.",
    image: "/images/figma/pf-nutrify-2d.png",
  },
];

export function InteractiveShowreelStage() {
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "center center"],
  });

  // Aceternity Container Scroll Animation: gentle 3D tilt-to-flat as stage enters viewport
  const rotateX = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [10, 0]);
  const stageScale = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [0.95, 1]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [pointerShift, setPointerShift] = useState({ x: 0, y: 0 });
  const active = SHOWCASE_CHAPTERS[activeIdx];

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPointerShift({ x: nx * -12, y: ny * -8 });
  }

  return (
    <div ref={stageRef} style={{ perspective: "1200px" }}>
      <motion.div
        style={{ rotateX, scale: stageScale, transformOrigin: "center top" }}
        onPointerLeave={() => setPointerShift({ x: 0, y: 0 })}
        onPointerMove={handlePointerMove}
        onClick={() => setActiveIdx((prev) => (prev + 1) % SHOWCASE_CHAPTERS.length)}
        role="region"
        aria-label="Galeri karya pilihan Efika Creative"
        className="relative overflow-hidden rounded-[24px] border border-[var(--pub-border)] bg-[#141416] shadow-xl will-change-transform cursor-pointer select-none"
      >
        <div className="relative h-[400px] sm:h-[520px] lg:h-[600px] w-full overflow-hidden">
          {SHOWCASE_CHAPTERS.map((chapter, idx) => {
            const isCurrent = idx === activeIdx;
            return (
              <div
                key={chapter.id}
                aria-hidden={!isCurrent}
                className={cn(
                  "absolute inset-0 transition-[opacity,transform,filter] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  isCurrent
                    ? "opacity-100 scale-100 blur-0 z-10"
                    : "opacity-0 scale-[1.02] blur-[2px] z-0",
                )}
              >
                <div
                  className="h-full w-full transition-transform duration-300 ease-out"
                  style={{
                    transform: isCurrent
                      ? `translate3d(${pointerShift.x}px, ${pointerShift.y}px, 0)`
                      : undefined,
                  }}
                >
                  <img
                    src={chapter.image}
                    alt={`${chapter.client} — ${chapter.discipline} oleh Efika Creative`}
                    className="efika-scroll-img-parallax h-full w-full object-cover"
                  />
                </div>
              </div>
            );
          })}

          <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

          {/* Clean minimal bottom caption only — zero top chrome, zero chapter cards */}
          <div className="absolute bottom-5 left-5 right-5 sm:bottom-8 sm:left-8 sm:right-8 z-30 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl space-y-1">
              <p className="text-[12px] font-semibold tracking-wider uppercase text-white/70">
                {active.discipline} · {active.year}
              </p>
              <h2 className="text-2xl sm:text-[32px] font-bold tracking-[-0.025em] leading-tight text-white">
                {active.client}
              </h2>
              <p className="text-[13.5px] sm:text-[14.5px] leading-relaxed text-white/80">
                {active.caption}
              </p>
            </div>

            <div
              className="flex items-center gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              {SHOWCASE_CHAPTERS.map((chapter, idx) => (
                <button
                  key={chapter.id}
                  type="button"
                  aria-label={`Tampilkan karya ${chapter.client}`}
                  onClick={() => setActiveIdx(idx)}
                  className={cn(
                    "h-1.5 rounded-full transition-[width,background-color] duration-300 cursor-pointer",
                    idx === activeIdx
                      ? "w-8 bg-[#ff4632]"
                      : "w-2.5 bg-white/40 hover:bg-white/75",
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
