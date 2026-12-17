"use client";

import Link from "next/link";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const DISCIPLINES = [
  {
    id: "brand",
    label: "Visual Brand Identity",
    href: "/layanan#visual-brand-identity",
    note: "Logo · Tipografi · Brand Book",
  },
  {
    id: "packaging",
    label: "Kemasan Retail",
    href: "/layanan#desain-kemasan-retail",
    note: "Struktur Kemasan · Siap Cetak CMYK",
  },
  {
    id: "motion",
    label: "Animasi 2D",
    href: "/layanan#2d-animation",
    note: "Explainer · Karakter · Motion Brand",
  },
] as const;

interface FrameRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function DirectionAwareDisciplines() {
  const reduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const [activeId, setActiveId] = useState<string>(DISCIPLINES[0].id);
  const [entryEdge, setEntryEdge] = useState<"left" | "right">("left");
  const [frame, setFrame] = useState<FrameRect | null>(null);

  const measure = useCallback((id: string) => {
    const container = containerRef.current;
    const el = itemRefs.current[id];
    if (!container || !el) return;
    const cRect = container.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    setFrame({
      left: eRect.left - cRect.left,
      top: eRect.top - cRect.top,
      width: eRect.width,
      height: eRect.height,
    });
  }, []);

  useLayoutEffect(() => {
    measure(activeId);
    const onResize = () => measure(activeId);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeId, measure]);

  function handleActivate(id: string, e?: React.PointerEvent<HTMLAnchorElement>) {
    if (e) {
      const rect = e.currentTarget.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      setEntryEdge(relX > rect.width / 2 ? "right" : "left");
    }
    setActiveId(id);
  }

  const activeItem = DISCIPLINES.find((d) => d.id === activeId) ?? DISCIPLINES[0];

  return (
    <div className="space-y-2.5">
      <div
        ref={containerRef}
        className="relative flex flex-wrap items-center gap-x-2 gap-y-2.5 text-[15px] sm:text-[16px] leading-[1.7] text-[var(--pub-secondary)]"
      >
        {/* Sliding Figma-Style Selection Bounding Box (Direction Aware Selection) */}
        {frame && (
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={{
              x: frame.left,
              y: frame.top,
              width: frame.width,
              height: frame.height,
            }}
            transition={
              reduced
                ? { duration: 0.15 }
                : { type: "spring", stiffness: 460, damping: 34, mass: 0.7 }
            }
            className="pointer-events-none absolute top-0 left-0 z-0 border-[1.5px] border-[#ff4632] bg-[#ff4632]/[0.07]"
          >
            {/* 4 Figma Corner Resize Handles */}
            <span className="absolute -top-[3.5px] -left-[3.5px] h-[6px] w-[6px] border border-[#ff4632] bg-[var(--pub-surface)]" />
            <span className="absolute -top-[3.5px] -right-[3.5px] h-[6px] w-[6px] border border-[#ff4632] bg-[var(--pub-surface)]" />
            <span className="absolute -bottom-[3.5px] -left-[3.5px] h-[6px] w-[6px] border border-[#ff4632] bg-[var(--pub-surface)]" />
            <span className="absolute -bottom-[3.5px] -right-[3.5px] h-[6px] w-[6px] border border-[#ff4632] bg-[var(--pub-surface)]" />

            {/* Live Figma Dimension Tag */}
            <span className="hidden sm:inline-block absolute -bottom-[21px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[4px] bg-[#ff4632] px-1.5 py-[1px] text-[10px] font-semibold tracking-tight text-white tabular-nums">
              {Math.round(frame.width)} × {Math.round(frame.height)}
            </span>
          </motion.div>
        )}

        <span>Merancang</span>
        {DISCIPLINES.map((item, idx) => {
          const isSelected = item.id === activeId;
          return (
            <span key={item.id} className="inline-flex items-center gap-2">
              <Link
                ref={(node) => {
                  itemRefs.current[item.id] = node;
                }}
                href={item.href}
                onPointerEnter={(e) => handleActivate(item.id, e)}
                onFocus={() => handleActivate(item.id)}
                className="relative z-10 inline-flex items-center overflow-hidden px-2 py-0.5 font-semibold text-[var(--pub-ink)] transition-colors hover:text-[#ff4632]"
              >
                {isSelected && !reduced && (
                  <motion.span
                    key={`${item.id}-${entryEdge}`}
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                    style={{
                      transformOrigin: entryEdge === "left" ? "left center" : "right center",
                    }}
                    className="pointer-events-none absolute inset-0 -z-10 bg-[#ff4632]/10"
                  />
                )}
                <span>{item.label}</span>
              </Link>
              {idx === 0 && <span>,</span>}
              {idx === 1 && <span>dan</span>}
            </span>
          );
        })}
        <span>di Bandung.</span>
      </div>

      <p className="pt-4 text-[12.5px] font-medium text-[var(--pub-muted)]">
        <span className="text-[#ff4632] font-semibold">{activeItem.label}</span> ·{" "}
        {activeItem.note}
      </p>
    </div>
  );
}
