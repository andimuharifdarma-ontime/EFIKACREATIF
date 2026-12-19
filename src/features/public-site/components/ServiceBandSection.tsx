"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { GalleryPrintFrame } from "./motion/GalleryPrintFrame";

const SERVICE_POSTERS = [
  {
    id: "brand",
    title: "Visual Brand Identity",
    focus: "Logo · Sistem · Panduan",
    summary: "Logo utama, sistem warna, tipografi, dan brand book siap pakai.",
    image: "/images/figma/svc-brand-identity.webp",
    href: "/layanan#visual-brand-identity",
  },
  {
    id: "packaging",
    title: "Packaging & Graphic",
    focus: "Kemasan · Retail · Collateral",
    summary: "Struktur kemasan, label cetak CMYK, dan visual rak yang mencuri perhatian.",
    image: "/images/figma/svc-graphic-packaging.webp",
    href: "/layanan#desain-kemasan-retail",
  },
  {
    id: "motion",
    title: "2D Animation & Motion",
    focus: "Karakter · Explainer · Motion",
    summary: "Desain karakter orisinal, storyboard, hingga video explainer siap tayang.",
    image: "/images/figma/svc-2d-animation.webp",
    href: "/layanan#2d-animation",
  },
];

export function ServiceBandSection() {
  const reduced = useReducedMotion();
  const bandRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: bandRef,
    offset: ["start 92%", "start 26%"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.35,
  });

  const stageScale = useTransform(smoothProgress, [0, 1], reduced ? [1, 1] : [0.955, 1]);
  const stageRadius = useTransform(smoothProgress, [0, 1], reduced ? [0, 0] : [32, 0]);

  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <section ref={bandRef} aria-labelledby="services-heading" className="py-4">
      <motion.div
        style={{ scale: stageScale, borderRadius: stageRadius }}
        className="bg-[#111113] text-[#faf8f5] overflow-hidden will-change-transform"
      >
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-14 lg:py-28 space-y-10">
          <div className="flex items-baseline justify-between gap-4 border-t border-white/12 pt-6">
            <h2
              id="services-heading"
              className="text-[13px] font-semibold uppercase tracking-[0.12em] text-white/50"
            >
              Disiplin Studio
            </h2>
            <Link
              href="/layanan"
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-white hover:text-[#ff4632] transition-colors"
            >
              <span>Lihat Rincian</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
            </Link>
          </div>

          {/* 3 Large Vertical Visual Posters — Tactile 3D Matte Print Tilt + Loupe Cursor */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:gap-9">
            {SERVICE_POSTERS.map((poster, idx) => {
              const isDimmed = hoveredId !== null && hoveredId !== poster.id;
              return (
                <Link
                  key={poster.id}
                  href={poster.href}
                  onPointerEnter={() => setHoveredId(poster.id)}
                  onPointerLeave={() => setHoveredId(null)}
                  className={cn(
                    "group block space-y-3.5 transition-opacity duration-300",
                    isDimmed && "md:opacity-50",
                  )}
                >
                  <GalleryPrintFrame
                    enableTilt
                    cursorLabel="Eksplor ↗"
                    delay={idx * 0.09}
                    className="aspect-[4/5] w-full bg-white/5"
                  >
                    <img
                      src={poster.image}
                      alt={`${poster.title} — Efika Creative`}
                      loading="lazy"
                      decoding="async"
                      className="efika-scroll-img-parallax h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.045]"
                    />
                  </GalleryPrintFrame>

                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-[19px] font-semibold tracking-tight text-white group-hover:text-[#ff4632] transition-colors">
                        {poster.title}
                      </h3>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-white/40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#ff4632]" />
                    </div>
                    <p className="text-[12.5px] font-medium text-white/45">{poster.focus}</p>
                    <p className="text-[13.5px] leading-relaxed text-white/70">{poster.summary}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
