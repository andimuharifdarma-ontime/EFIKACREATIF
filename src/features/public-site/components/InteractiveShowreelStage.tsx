"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const SHOWCASE_FRAMES = [
  {
    id: "kopi-senja",
    client: "Kopi Senja Roastery",
    meta: "Brand Identity & Packaging · 2026",
    image: "/images/figma/hero-showreel-kopi-senja.png",
  },
  {
    id: "kawi-tea",
    client: "Kawi Artisanal Tea",
    meta: "Packaging Craft · 2026",
    image: "/images/figma/editorial-packaging-craft.jpg",
  },
  {
    id: "bloom-botanical",
    client: "Bloom Botanical",
    meta: "Visual System & Skincare · 2026",
    image: "/images/figma/pf-bloom-skincare.png",
  },
  {
    id: "nutrify-2d",
    client: "Nutrify 2D Campaign",
    meta: "Character & Motion Story · 2026",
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

  const stageScale = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [0.97, 1]);
  const [activeIdx, setActiveIdx] = useState(0);
  const active = SHOWCASE_FRAMES[activeIdx];

  function handleNext() {
    setActiveIdx((prev) => (prev + 1) % SHOWCASE_FRAMES.length);
  }

  return (
    <div ref={stageRef} className="space-y-3.5">
      {/* Pure Untouched Photography — Zero Text Overlays Covering the Artwork */}
      <motion.div
        style={{ scale: stageScale }}
        onClick={handleNext}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleNext();
          }
        }}
        aria-label={`Karya ${active.client}. Klik untuk melihat karya berikutnya`}
        className="relative h-[56vh] min-h-[380px] sm:h-[66vh] lg:h-[72vh] max-h-[760px] w-full overflow-hidden rounded-[18px] bg-[#141416] cursor-pointer select-none will-change-transform"
      >
        {SHOWCASE_FRAMES.map((frame, idx) => {
          const isCurrent = idx === activeIdx;
          return (
            <img
              key={frame.id}
              src={frame.image}
              alt={`${frame.client} — ${frame.meta} oleh Efika Creative`}
              aria-hidden={!isCurrent}
              className={cn(
                "efika-scroll-img-parallax absolute inset-0 h-full w-full object-cover transition-[opacity,transform,filter] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]",
                isCurrent
                  ? "opacity-100 scale-100 blur-0 z-10"
                  : "opacity-0 scale-[1.02] blur-[2px] z-0",
              )}
            />
          );
        })}
      </motion.div>

      {/* Single Quiet Gallery Plaque Line Directly Beneath the Photograph */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5 text-[13px]">
        <p className="text-[var(--pub-ink)] font-semibold">
          {active.client}{" "}
          <span className="font-normal text-[var(--pub-muted)]">— {active.meta}</span>
        </p>

        <button
          type="button"
          onClick={handleNext}
          className="group inline-flex items-center gap-2 text-[12.5px] font-medium text-[var(--pub-secondary)] hover:text-[var(--pub-ink)] transition-colors cursor-pointer tabular-nums"
        >
          <span>
            0{activeIdx + 1} / 0{SHOWCASE_FRAMES.length}
          </span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
}
