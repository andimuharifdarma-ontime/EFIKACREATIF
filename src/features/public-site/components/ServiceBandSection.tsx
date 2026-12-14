"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Film, Layers, PenTool } from "lucide-react";
import { ScrollReveal } from "./ScrollReveal";

const STUDIO_DISCIPLINES = [
  {
    id: "brand",
    num: "01",
    title: "Visual Brand Identity",
    description:
      "Membangun karakter merek yang konsisten — mulai dari logo, palet warna, tipografi, hingga buku panduan merek.",
    focus: "Sistem Logo · Tipografi · Brand Book",
    image: "/images/figma/svc-brand-identity.png",
    icon: Layers,
    href: "/layanan#visual-brand-identity",
  },
  {
    id: "packaging",
    num: "02",
    title: "Graphic & Packaging Design",
    description:
      "Merancang kemasan yang nyaman digenggam, mudah dikenali di rak ritel, serta materi komunikasi visual harian.",
    focus: "Kemasan Cetak · Visual Ritel · Collateral",
    image: "/images/figma/svc-graphic-packaging.png",
    icon: PenTool,
    href: "/layanan#desain-kemasan-retail",
  },
  {
    id: "motion",
    num: "03",
    title: "2D Animation & Motion",
    description:
      "Menghidupkan cerita produk lewat ilustrasi bergerak, karakter ekspresif, dan video explainer yang mudah dicerna.",
    focus: "Explainer · Karakter · Motion Brand",
    image: "/images/figma/svc-2d-animation.png",
    icon: Film,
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
    const tilt = Math.max(-7, Math.min(7, vx * 0.25));
    setCursor({ x, y, tilt });
  }

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-[72px] lg:py-24 space-y-10">
      <ScrollReveal>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-[740px] space-y-1.5">
            <p className="text-[12.5px] font-semibold text-[#ff4632]">Bidang Garapan Studio</p>
            <h2 className="text-3xl sm:text-[38px] font-bold tracking-[-0.025em] leading-[1.12] text-[var(--pub-ink)]">
              Tiga disiplin visual yang kami kerjakan dengan teliti.
            </h2>
          </div>

          <Link
            href="/layanan"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--pub-border-strong)] bg-[var(--pub-surface)] px-5 py-2.5 text-[13.5px] font-semibold text-[var(--pub-ink)] hover:border-[#ff4632] transition-colors"
          >
            <span>Eksplorasi Layanan</span>
            <ArrowRight className="h-[15px] w-[15px]" strokeWidth={2} />
          </Link>
        </div>
      </ScrollReveal>

      <div
        ref={listRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHoveredIdx(null)}
        className="relative border-t border-[var(--pub-border)]"
      >
        {STUDIO_DISCIPLINES.map((item, idx) => {
          const Icon = item.icon;
          const isHovered = hoveredIdx === idx;
          return (
            <ScrollReveal key={item.id} delayMs={idx * 70}>
              <Link
                href={item.href}
                onPointerEnter={() => setHoveredIdx(idx)}
                className="group flex flex-col justify-between gap-5 border-b border-[var(--pub-border)] py-7 transition-colors hover:bg-[var(--pub-surface-soft)]/50 sm:px-3 lg:flex-row lg:items-center lg:py-9"
              >
                <div className="flex items-start gap-5 max-w-[740px] transition-transform duration-300 ease-out group-hover:translate-x-2">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[var(--pub-surface-soft)] text-[#ff4632] border border-[var(--pub-border)]">
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
                  </span>
                  <div className="space-y-1.5">
                    <div className="flex items-baseline gap-3">
                      <span className="text-[13px] font-bold text-[#ff4632] tabular-nums">
                        {item.num}
                      </span>
                      <h3 className="text-[22px] sm:text-[26px] font-bold tracking-tight text-[var(--pub-ink)] group-hover:text-[#ff4632] transition-colors">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-[14.5px] leading-[1.6] text-[var(--pub-secondary)]">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 lg:justify-end">
                  <span className="text-[13px] font-medium text-[var(--pub-muted)] group-hover:text-[var(--pub-ink)] transition-colors">
                    {item.focus}
                  </span>
                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,border-color,color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                      isHovered
                        ? "border-[#ff4632] bg-[#ff4632] text-white rotate-12"
                        : "border-[var(--pub-border)] text-[var(--pub-ink)]"
                    }`}
                  >
                    <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                  </span>
                </div>

                {/* Mobile inline thumbnail */}
                <div className="h-[170px] w-full overflow-hidden rounded-[14px] bg-[var(--pub-surface-soft)] lg:hidden">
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

        {/* Desktop Cursor-Following Floating Artwork Preview */}
        <div
          aria-hidden="true"
          className={`pointer-events-none hidden lg:block absolute z-20 h-[196px] w-[290px] overflow-hidden rounded-[16px] border border-white/20 bg-[#141416] shadow-2xl transition-opacity duration-200 ${
            hoveredIdx !== null ? "opacity-100" : "opacity-0"
          }`}
          style={{
            left: 0,
            top: 0,
            transform: `translate3d(${cursor.x + 28}px, ${cursor.y - 98}px, 0) rotate(${cursor.tilt}deg)`,
            transition: "transform 140ms var(--ease-out), opacity 180ms ease",
          }}
        >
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
      </div>
    </section>
  );
}
