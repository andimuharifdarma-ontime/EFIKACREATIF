"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollReveal } from "./ScrollReveal";

const SERVICE_POSTERS = [
  {
    id: "brand",
    title: "Visual Brand Identity",
    focus: "Logo · Sistem · Panduan",
    image: "/images/figma/svc-brand-identity.png",
    href: "/layanan#visual-brand-identity",
  },
  {
    id: "packaging",
    title: "Packaging & Graphic",
    focus: "Kemasan · Retail · Collateral",
    image: "/images/figma/svc-graphic-packaging.png",
    href: "/layanan#desain-kemasan-retail",
  },
  {
    id: "motion",
    title: "2D Animation & Motion",
    focus: "Karakter · Explainer · Motion",
    image: "/images/figma/svc-2d-animation.png",
    href: "/layanan#2d-animation",
  },
];

export function ServiceBandSection() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <section
      aria-labelledby="services-heading"
      className="bg-[#111113] text-[#faf8f5]"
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

        {/* 3 Large Vertical Visual Posters — Show, Don't Tell */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:gap-9">
          {SERVICE_POSTERS.map((poster) => {
            const isDimmed = hoveredId !== null && hoveredId !== poster.id;
            return (
              <ScrollReveal key={poster.id} variant="scale">
                <Link
                  href={poster.href}
                  onPointerEnter={() => setHoveredId(poster.id)}
                  onPointerLeave={() => setHoveredId(null)}
                  className={cn(
                    "group block space-y-3.5 transition-opacity duration-300",
                    isDimmed && "md:opacity-50",
                  )}
                >
                  <div className="aspect-[4/5] w-full overflow-hidden rounded-[16px] bg-white/5">
                    <img
                      src={poster.image}
                      alt={`${poster.title} — Efika Creative`}
                      className="efika-scroll-img-parallax h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.04]"
                    />
                  </div>

                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[19px] font-semibold tracking-tight text-white group-hover:text-[#ff4632] transition-colors">
                      {poster.title}
                    </h3>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-white/40 group-hover:text-[#ff4632] transition-colors" />
                  </div>
                  <p className="text-[13px] text-white/50">{poster.focus}</p>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
