"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { ArrowUpRight, MoveHorizontal } from "lucide-react";

export function RebrandingCompareStage() {
  const [position, setPosition] = useState(42);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(92, Math.max(8, Math.round(pct * 10) / 10)));
  }, []);

  return (
    <div className="overflow-hidden rounded-[22px] border border-[var(--pub-border)] bg-[#141416] shadow-lg">
      <div
        ref={containerRef}
        role="slider"
        tabIndex={0}
        aria-label="Geser perbandingan kemasan sebelum dan sesudah rebranding Efika Creative"
        aria-valuemin={8}
        aria-valuemax={92}
        aria-valuenow={Math.round(position)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setPosition((p) => Math.max(8, p - 4));
          if (e.key === "ArrowRight") setPosition((p) => Math.min(92, p + 4));
        }}
        onPointerDown={(e) => {
          setDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className="relative h-[320px] sm:h-[440px] lg:h-[520px] w-full select-none touch-none cursor-ew-resize overflow-hidden"
      >
        {/* AFTER layer: Sharp editorial Efika rebranding photography */}
        <img
          src="/images/figma/hero-showreel-kopi-senja.png"
          alt="Sesudah rebranding oleh Efika Creative — Kopi Senja Roastery"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* BEFORE layer: Clipped left side showing raw unbranded / low-contrast look */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src="/images/figma/hero-showreel-kopi-senja.png"
            alt="Sebelum rebranding — kemasan standar tanpa sistem identitas"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover grayscale contrast-[0.72] brightness-[0.82] blur-[1.5px] scale-[1.02]"
          />
          <div className="absolute inset-0 bg-[#2a2826]/38" />
          <div className="absolute left-5 bottom-16 sm:left-8 sm:bottom-20 max-w-xs rounded-[14px] border border-white/15 bg-black/55 p-4 text-white backdrop-blur-md">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/65">
              Sebelum Rebranding
            </p>
            <p className="mt-1 text-[13.5px] leading-snug text-white/90">
              Kemasan polos, hierarki warna lemah, sulit dikenali pembeli di rak ritel.
            </p>
          </div>
        </div>

        {/* Top labels */}
        <span className="pointer-events-none absolute top-4 left-4 rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 text-[11.5px] font-semibold text-white/90 backdrop-blur-md">
          Sebelum · Kemasan Generik
        </span>
        <span className="pointer-events-none absolute top-4 right-4 rounded-full bg-[#ff4632] px-3.5 py-1.5 text-[11.5px] font-semibold text-white shadow-sm">
          Sesudah · Efika Creative
        </span>

        {/* Divider line + tactile drag handle */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 w-[2px] bg-white shadow-[0_0_20px_rgba(0,0,0,0.45)]"
          style={{ left: `${position}%` }}
        >
          <div
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-[#ff4632] text-white shadow-xl transition-transform duration-150 ${
              dragging ? "scale-110" : "scale-100"
            }`}
          >
            <MoveHorizontal className="h-5 w-5" strokeWidth={2.2} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#141416] px-5 py-3.5 sm:px-6 text-white">
        <div className="flex flex-wrap items-center gap-3 text-[13px]">
          <span className="font-semibold text-white">
            Geser untuk bandingkan · Kopi Senja Roastery
          </span>
          <span className="hidden sm:inline text-white/40">|</span>
          <span className="text-[12px] text-white/65 tabular-nums">
            Tampilan Efika: {Math.round(100 - position)}%
          </span>
        </div>

        <Link
          href="/portofolio/kopi-senja-roastery"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#ff8528] hover:underline"
        >
          <span>Buka Studi Kasus</span>
          <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
        </Link>
      </div>
    </div>
  );
}
