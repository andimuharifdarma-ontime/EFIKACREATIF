"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowRight } from "lucide-react";
import { GalleryPrintFrame } from "./motion/GalleryPrintFrame";

const EASE_OUT_EXPO: [number, number, number, number] = [0.23, 1, 0.32, 1];

const SHOWCASE_FRAMES = [
  {
    id: "kopi-senja",
    client: "Kopi Senja Roastery",
    meta: "Brand Identity & Packaging · 2026",
    image: "/images/figma/hero-showreel-kopi-senja.webp",
  },
  {
    id: "kawi-tea",
    client: "Kawi Artisanal Tea",
    meta: "Packaging Craft · 2026",
    image: "/images/figma/editorial-packaging-craft.webp",
  },
  {
    id: "bloom-botanical",
    client: "Bloom Botanical",
    meta: "Visual System & Skincare · 2026",
    image: "/images/figma/pf-bloom-skincare.webp",
  },
  {
    id: "nutrify-2d",
    client: "Nutrify 2D Campaign",
    meta: "Character & Motion Story · 2026",
    image: "/images/figma/pf-nutrify-2d.webp",
  },
];

export function InteractiveShowreelStage() {
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end start"],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 26,
    mass: 0.35,
  });

  const stageRotateX = useTransform(smoothScroll, [0, 1], reduced ? [0, 0] : [0, 10]);
  const stageScale = useTransform(smoothScroll, [0, 1], reduced ? [1, 1] : [1, 0.94]);
  const imageParallaxY = useTransform(smoothScroll, [0, 1], reduced ? ["0%", "0%"] : ["0%", "8%"]);
  const [activeIdx, setActiveIdx] = useState(0);
  const active = SHOWCASE_FRAMES[activeIdx];

  function handleNext() {
    setActiveIdx((prev) => (prev + 1) % SHOWCASE_FRAMES.length);
  }

  return (
    <div ref={stageRef} className="space-y-3.5" style={{ perspective: "1400px" }}>
      {/* Pure Untouched Photography — 3D Scroll Perspective Recline + Silk-Print Plate Wipe */}
      <motion.div
        style={{ rotateX: stageRotateX, scale: stageScale, transformStyle: "preserve-3d" }}
        className="will-change-transform origin-top"
      >
        <GalleryPrintFrame
          immediate
          delay={0.14}
          cursorLabel="Berikutnya →"
          onClick={handleNext}
          className="rounded-[18px] bg-[#141416] select-none"
        >
          <div
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleNext();
              }
            }}
            aria-label={`Karya ${active.client}. Klik untuk melihat karya berikutnya`}
            className="relative h-[56vh] min-h-[380px] sm:h-[66vh] lg:h-[72vh] max-h-[760px] w-full overflow-hidden"
          >
            <AnimatePresence initial={false} mode="sync">
              <motion.img
                key={active.id}
                src={active.image}
                alt={`${active.client} — ${active.meta} oleh Efika Creative`}
                fetchPriority={activeIdx === 0 ? "high" : "auto"}
                decoding="async"
                style={{ y: imageParallaxY }}
                initial={
                  reduced
                    ? { opacity: 0 }
                    : { clipPath: "inset(0% 0% 0% 100%)", scale: 1.055, opacity: 1 }
                }
                animate={
                  reduced
                    ? { opacity: 1 }
                    : { clipPath: "inset(0% 0% 0% 0%)", scale: 1, opacity: 1 }
                }
                exit={
                  reduced
                    ? { opacity: 0 }
                    : { scale: 0.985, opacity: 0.45 }
                }
                transition={{ duration: 0.68, ease: EASE_OUT_EXPO }}
                className="absolute inset-0 h-[108%] -top-[4%] w-full object-cover will-change-transform"
              />
            </AnimatePresence>
          </div>
        </GalleryPrintFrame>
      </motion.div>

      {/* Single Quiet Gallery Plaque Line Directly Beneath the Photograph */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5 text-[13px]">
        <div className="h-5 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={active.id}
              initial={reduced ? false : { y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduced ? undefined : { y: -12, opacity: 0 }}
              transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
              className="text-[var(--pub-ink)] font-semibold"
            >
              {active.client}{" "}
              <span className="font-normal text-[var(--pub-muted)]">— {active.meta}</span>
            </motion.p>
          </AnimatePresence>
        </div>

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
