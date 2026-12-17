"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, MousePointer2 } from "lucide-react";
import { ScrollReveal } from "./ScrollReveal";

const STUDIO_DISCIPLINES = [
  {
    id: "brand",
    num: "01",
    title: "Visual Brand Identity",
    description:
      "Logo utama & turunan, sistem warna resmi, tipografi, dan Brand Book siap pakai.",
    timeline: "2 – 3 Minggu",
    focus: "Logo · Tipografi · Brand Book",
    image: "/images/figma/svc-brand-identity.png",
    href: "/layanan#visual-brand-identity",
  },
  {
    id: "packaging",
    num: "02",
    title: "Graphic & Packaging",
    description:
      "Desain kemasan retail siap cetak CMYK, visual media sosial, hingga collateral merek.",
    timeline: "1 – 2 Minggu",
    focus: "Kemasan Cetak · Visual Ritel · Collateral",
    image: "/images/figma/svc-graphic-packaging.png",
    href: "/layanan#desain-kemasan-retail",
  },
  {
    id: "motion",
    num: "03",
    title: "2D Animation & Motion",
    description:
      "Video explainer produk, ilustrasi bergerak, dan karakter ekspresif untuk kampanye digital.",
    timeline: "2 – 3 Minggu",
    focus: "Explainer · Karakter · Motion Brand",
    image: "/images/figma/svc-2d-animation.png",
    href: "/layanan#2d-animation",
  },
];

export function ServiceBandSection() {
  const listRef = useRef<HTMLDivElement>(null);
  const lastXRef = useRef(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0, tilt: 0 });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = listRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const vx = x - lastXRef.current;
    lastXRef.current = x;
    const tilt = Math.max(-7, Math.min(7, vx * 0.22));
    setCursor({ x, y, tilt });
  }

  return (
    <section
      aria-labelledby="services-heading"
      className="bg-[#111113] text-[#faf8f5] border-y border-white/10"
    >
      <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-[72px] lg:py-28 space-y-12">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-[760px] space-y-3">
              <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#ff8528] tabular-nums">
                [ 02 ] Disiplin Studio
              </p>
              <h2
                id="services-heading"
                className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-white"
              >
                Tiga keahlian inti yang kami kerjakan dengan{" "}
                <span className="font-editorial-italic text-[#ff4632] text-[1.14em]">
                  rasa.
                </span>
              </h2>
            </div>

            <Link
              href="/layanan"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-white/18 bg-white/[0.04] px-5 py-2.5 text-[13.5px] font-semibold text-white hover:border-[#ff4632] hover:bg-white/10 transition-colors"
            >
              <span>Lihat Semua Layanan</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </Link>
          </div>
        </ScrollReveal>

        {/* Giant Kinetic Dark Service Rows (ATM Hatypo + Keitoto Hover Preview) */}
        <div
          ref={listRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoveredIdx(null)}
          className="relative border-t border-white/12"
        >
          {STUDIO_DISCIPLINES.map((item, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <ScrollReveal key={item.id} delayMs={idx * 65}>
                <Link
                  href={item.href}
                  onPointerEnter={() => setHoveredIdx(idx)}
                  className="group flex flex-col justify-between gap-6 border-b border-white/12 py-8 transition-colors hover:bg-white/[0.025] sm:px-4 lg:flex-row lg:items-center lg:py-11"
                >
                  <div className="space-y-2.5 max-w-[780px] transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-2">
                    <div className="flex items-baseline gap-4">
                      <span
                        className={`text-[14px] font-bold tabular-nums transition-colors ${
                          isHovered ? "text-[#ff4632]" : "text-white/35"
                        }`}
                      >
                        {item.num}
                      </span>
                      <h3
                        className={`text-3xl sm:text-5xl lg:text-[52px] font-bold tracking-[-0.03em] leading-[1.04] transition-colors duration-200 ${
                          hoveredIdx === null
                            ? "text-white/85"
                            : isHovered
                              ? "text-white"
                              : "text-white/30"
                        }`}
                      >
                        {item.title}
                      </h3>
                    </div>
                    <p className="pl-8 text-[14.5px] leading-[1.6] text-white/55 group-hover:text-white/80 transition-colors">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-5 pl-8 lg:pl-0 lg:justify-end">
                    <div className="space-y-0.5 lg:text-right">
                      <p className="text-[12.5px] font-semibold text-white/80">{item.focus}</p>
                      <p className="text-[12px] text-[#ff8528] tabular-nums">
                        Estimasi {item.timeline}
                      </p>
                    </div>
                    <span
                      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,border-color,color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                        isHovered
                          ? "border-[#ff4632] bg-[#ff4632] text-white rotate-12"
                          : "border-white/20 text-white/70"
                      }`}
                    >
                      <ArrowUpRight className="h-4.5 w-4.5" strokeWidth={2} />
                    </span>
                  </div>

                  {/* Mobile inline artwork preview */}
                  <div className="h-[180px] w-full overflow-hidden rounded-[14px] bg-white/5 lg:hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </Link>
              </ScrollReveal>
            );
          })}

          {/* Desktop Spring-Tracked Floating Artwork + Multiplayer Designer Cursor Tag */}
          <div
            aria-hidden="true"
            className={`pointer-events-none hidden lg:block absolute z-20 h-[210px] w-[310px] overflow-visible transition-opacity duration-200 ${
              hoveredIdx !== null ? "opacity-100" : "opacity-0"
            }`}
            style={{
              left: 0,
              top: 0,
              transform: `translate3d(${cursor.x + 32}px, ${cursor.y - 105}px, 0) rotate(${cursor.tilt}deg)`,
              transition: "transform 140ms var(--ease-out), opacity 180ms ease",
            }}
          >
            <div className="relative h-full w-full overflow-hidden rounded-[18px] border border-white/20 bg-[#18181b] shadow-2xl">
              {STUDIO_DISCIPLINES.map((item, idx) => (
                <img
                  key={item.id}
                  src={item.image}
                  alt=""
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
                    hoveredIdx === idx ? "opacity-100" : "opacity-0"
                  }`}
                />
              ))}
            </div>
            <span className="absolute -bottom-3 -left-3 inline-flex items-center gap-1 rounded-full bg-[#ff4632] px-2.5 py-1 text-[10.5px] font-bold text-white shadow-lg">
              <MousePointer2 className="h-3 w-3 fill-current" />
              Efika Studio
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
