"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

const SHOWCASE_CHAPTERS = [
  {
    id: "kopi-senja",
    num: "01",
    client: "Kopi Senja Roastery",
    discipline: "Brand Identity & Kemasan",
    year: "2026",
    caption: "Tipografi hangat dan proporsi kemasan yang langsung menonjol di rak specialty coffee.",
    image: "/images/figma/hero-showreel-kopi-senja.png",
    href: "/portofolio",
  },
  {
    id: "bloom-botanical",
    num: "02",
    client: "Bloom Botanical",
    discipline: "Packaging & Visual System",
    year: "2026",
    caption: "Palet botani tenang dengan ruang napas lega untuk lini perawatan kulit modern.",
    image: "/images/figma/pf-bloom-skincare.png",
    href: "/portofolio",
  },
  {
    id: "dapoer-rasa",
    num: "03",
    client: "Dapoer Rasa Nusantara",
    discipline: "Kemasan Retail & Ilustrasi",
    year: "2025",
    caption: "Sistem kode warna varian rasa yang tegas dan akrab bagi konsumen ritel Indonesia.",
    image: "/images/figma/pf-dapoer-rasa.png",
    href: "/portofolio",
  },
  {
    id: "nutrify-2d",
    num: "04",
    client: "Nutrify 2D Campaign",
    discipline: "Animasi 2D & Motion Story",
    year: "2026",
    caption: "Narasi karakter ekspresif yang menyederhanakan cerita nutrisi jadi konten memikat.",
    image: "/images/figma/pf-nutrify-2d.png",
    href: "/portofolio",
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
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [pointerShift, setPointerShift] = useState({ x: 0, y: 0 });

  const effectivePaused = isPaused || isHovered;
  const active = SHOWCASE_CHAPTERS[activeIdx];

  useEffect(() => {
    if (reduced || effectivePaused) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % SHOWCASE_CHAPTERS.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [reduced, effectivePaused]);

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
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => {
          setIsHovered(false);
          setPointerShift({ x: 0, y: 0 });
        }}
        onPointerMove={handlePointerMove}
        className="relative overflow-hidden rounded-[24px] border border-[var(--pub-border)] bg-[#141416] shadow-xl will-change-transform"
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

          <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/75 via-black/10 to-black/30" />

          {/* Top Controls */}
          <div className="absolute top-4 left-4 right-4 sm:top-6 sm:left-6 sm:right-6 z-30 flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-black/45 px-3.5 py-1.5 text-[12px] font-medium text-white backdrop-blur-md">
              <span className="font-bold text-[#ff8528] tabular-nums">
                {active.num} / 0{SHOWCASE_CHAPTERS.length}
              </span>
              <span className="h-3 w-px bg-white/20" />
              <span className="truncate">{active.discipline}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPaused((v) => !v)}
                aria-label={isPaused ? "Putar pergantian karya" : "Jeda pergantian karya"}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/70 cursor-pointer"
              >
                {isPaused ? (
                  <Play className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Pause className="h-3.5 w-3.5 fill-current" />
                )}
              </button>

              <Link
                href={active.href}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/95 px-4 text-[12.5px] font-semibold text-[#1c1c1e] shadow-sm transition-transform duration-150 hover:scale-[1.02] active:scale-[0.97]"
              >
                <span>Buka Portofolio</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.2} />
              </Link>
            </div>
          </div>

          {/* Bottom Editorial Story & Chapter Rail */}
          <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 z-30 space-y-4">
            <div className="max-w-xl space-y-1">
              <p className="text-[12px] font-semibold tracking-wider uppercase text-white/70">
                Karya Terpilih · {active.year}
              </p>
              <h2 className="text-2xl sm:text-[32px] font-bold tracking-[-0.025em] leading-tight text-white">
                {active.client}
              </h2>
              <p className="text-[13.5px] sm:text-[14.5px] leading-relaxed text-white/80">
                {active.caption}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Pilih karya unggulan studio"
              className="grid grid-cols-2 gap-2 sm:grid-cols-4"
            >
              {SHOWCASE_CHAPTERS.map((chapter, idx) => {
                const isCurrent = idx === activeIdx;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    onClick={() => setActiveIdx(idx)}
                    className={cn(
                      "group relative overflow-hidden rounded-[12px] border px-3 py-2.5 text-left backdrop-blur-md transition-[background-color,border-color,color] duration-200 cursor-pointer",
                      isCurrent
                        ? "border-white/35 bg-white/18 text-white"
                        : "border-white/12 bg-black/40 text-white/70 hover:bg-black/55 hover:text-white",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#ff8528] tabular-nums">
                        {chapter.num}
                      </span>
                      <span className="hidden sm:inline text-[10.5px] text-white/55">
                        {chapter.year}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[12.5px] font-semibold">
                      {chapter.client}
                    </p>
                    <span className="mt-2 block h-[2px] w-full overflow-hidden rounded-full bg-white/15">
                      <span
                        key={isCurrent ? `bar-${activeIdx}` : `idle-${idx}`}
                        data-active={isCurrent}
                        data-paused={effectivePaused}
                        className={cn(
                          "efika-chapter-bar block h-full w-full bg-[#ff4632]",
                          !isCurrent && "scale-x-0",
                        )}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
