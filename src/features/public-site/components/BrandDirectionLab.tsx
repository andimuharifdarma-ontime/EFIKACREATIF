"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Copy } from "lucide-react";
import { buildWhatsAppUrl, cn, formatRupiah } from "@/lib/utils";

const DIRECTIONS = [
  {
    id: "editorial",
    code: "01",
    name: "Warm Editorial",
    reference: "Kopi Senja Roastery",
    service: "Visual Brand Identity",
    mood: "Hangat, artisanal, kontras tipografi tajam untuk rak ritel modern.",
    image: "/images/figma/hero-showreel-kopi-senja.png",
    basePrice: 4500000,
    days: "14–18 Hari",
    swatches: [
      { label: "Espresso", hex: "#2C1E1A" },
      { label: "Terracotta", hex: "#C85A32" },
      { label: "Warm Oat", hex: "#EFE6DC" },
      { label: "Coral Pop", hex: "#FF4632" },
    ],
  },
  {
    id: "botanical",
    code: "02",
    name: "Botanical Clean",
    reference: "Bloom Botanical Skincare",
    service: "Kemasan Retail",
    mood: "Tenang, bersih, ruang lega tinggi untuk brand kecantikan & wellness.",
    image: "/images/figma/pf-bloom-skincare.png",
    basePrice: 2800000,
    days: "10–14 Hari",
    swatches: [
      { label: "Sage Leaf", hex: "#7C8F72" },
      { label: "Alabaster", hex: "#F7F3EC" },
      { label: "Stone Ink", hex: "#2D2C2A" },
      { label: "Amber Glow", hex: "#D69E5C" },
    ],
  },
  {
    id: "nusantara",
    code: "03",
    name: "Bold Nusantara",
    reference: "Dapoer Rasa Nusantara",
    service: "Kemasan Retail",
    mood: "Kode warna varian tegas, ilustratif, langsung terbaca dari jarak 2 meter.",
    image: "/images/figma/pf-dapoer-rasa.png",
    basePrice: 2800000,
    days: "10–14 Hari",
    swatches: [
      { label: "Chili Red", hex: "#C93B2B" },
      { label: "Turmeric", hex: "#E6A82E" },
      { label: "Charcoal", hex: "#1F1D1B" },
      { label: "Warm Sand", hex: "#EFE4D4" },
    ],
  },
  {
    id: "motion2d",
    code: "04",
    name: "Kinetic 2D Story",
    reference: "Nutrify 2D Campaign",
    service: "Animasi 2D",
    mood: "Karakter ekspresif & ritme gerak lincah untuk iklan digital & explainer.",
    image: "/images/figma/pf-nutrify-2d.png",
    basePrice: 3500000,
    days: "14–18 Hari",
    swatches: [
      { label: "Cobalt", hex: "#0056F3" },
      { label: "Coral Spark", hex: "#FF4632" },
      { label: "Citrus", hex: "#FFB32C" },
      { label: "Cloud", hex: "#F5F7FA" },
    ],
  },
];

export function BrandDirectionLab() {
  const [selectedId, setSelectedId] = useState(DIRECTIONS[0].id);
  const [scale, setScale] = useState<"umkm" | "retail">("umkm");
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const active = DIRECTIONS.find((d) => d.id === selectedId) ?? DIRECTIONS[0];
  const estimatedPrice =
    scale === "retail" ? Math.round(active.basePrice * 1.45) : active.basePrice;

  const waUrl = buildWhatsAppUrl(
    `Halo Admin Efika Creative, saya baru mencoba Brand Direction Lab dan tertarik dengan arah visual "${active.name}" (ref: ${active.reference}, skala: ${scale === "umkm" ? "UMKM Tumbuh" : "Retail Nasional"}, estimasi ${formatRupiah(estimatedPrice)}). Boleh konsultasi lanjut?`,
  );

  function handleCopyHex(hex: string) {
    navigator.clipboard?.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1400);
  }

  function handleCardMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 7, ry: px * 9 });
  }

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-[72px] lg:py-20">
      <div className="rounded-[26px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-6 sm:p-10 space-y-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-[12.5px] font-semibold text-[#ff4632]">
              Brand Direction Lab · Interaktif
            </p>
            <h2 className="text-3xl sm:text-[36px] font-bold tracking-[-0.025em] leading-[1.12] text-[var(--pub-ink)]">
              Coba arah visual &amp; estimasi untuk brand Anda.
            </h2>
          </div>

          <div className="inline-flex rounded-full border border-[var(--pub-border)] bg-[var(--pub-bg)] p-1 self-start">
            <button
              type="button"
              onClick={() => setScale("umkm")}
              className={cn(
                "rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer",
                scale === "umkm"
                  ? "bg-[var(--pub-pill-bg)] text-[var(--pub-pill-ink)]"
                  : "text-[var(--pub-secondary)]",
              )}
            >
              Skala UMKM Tumbuh
            </button>
            <button
              type="button"
              onClick={() => setScale("retail")}
              className={cn(
                "rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer",
                scale === "retail"
                  ? "bg-[var(--pub-pill-bg)] text-[var(--pub-pill-ink)]"
                  : "text-[var(--pub-secondary)]",
              )}
            >
              Skala Retail Nasional
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 space-y-2.5">
            {DIRECTIONS.map((dir) => {
              const isSelected = dir.id === active.id;
              return (
                <button
                  key={dir.id}
                  type="button"
                  onClick={() => setSelectedId(dir.id)}
                  className={cn(
                    "w-full rounded-[16px] border p-4 text-left transition-all cursor-pointer",
                    isSelected
                      ? "border-[#ff4632] bg-[var(--pub-surface-soft)]"
                      : "border-[var(--pub-border)] bg-transparent hover:border-[var(--pub-border-strong)]",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[15px] font-bold text-[var(--pub-ink)]">
                      <span className="mr-2 text-[12px] text-[#ff4632] tabular-nums">
                        {dir.code}
                      </span>
                      {dir.name}
                    </span>
                    <span className="text-[12px] text-[var(--pub-muted)]">{dir.service}</span>
                  </div>
                  <p className="mt-1 text-[13px] leading-snug text-[var(--pub-secondary)]">
                    {dir.mood}
                  </p>
                </button>
              );
            })}
          </div>

          <div
            className="lg:col-span-7"
            style={{ perspective: "1000px" }}
            onPointerMove={handleCardMove}
            onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
          >
            <div
              className="overflow-hidden rounded-[22px] border border-[var(--pub-border)] bg-[var(--pub-bg)] p-5 sm:p-6 space-y-5 shadow-md transition-transform duration-200 ease-out"
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              }}
            >
              <div className="h-[240px] sm:h-[300px] w-full overflow-hidden rounded-[16px] bg-[#141416]">
                <img
                  key={active.id}
                  src={active.image}
                  alt={active.reference}
                  className="h-full w-full object-cover transition-all duration-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {active.swatches.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    onClick={() => handleCopyHex(sw.hex)}
                    className="group flex items-center gap-2.5 rounded-[12px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-2.5 text-left hover:border-[#ff4632] transition-colors cursor-pointer"
                  >
                    <span
                      className="h-7 w-7 shrink-0 rounded-[8px] border border-black/10"
                      style={{ backgroundColor: sw.hex }}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-[11.5px] font-bold text-[var(--pub-ink)]">
                        {sw.label}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10.5px] text-[var(--pub-muted)] tabular-nums">
                        {copiedHex === sw.hex ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            Tersalin
                          </>
                        ) : (
                          <>
                            {sw.hex}
                            <Copy className="h-2.5 w-2.5 opacity-0 group-hover:opacity-100" />
                          </>
                        )}
                      </span>
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--pub-border)] pt-4">
                <div>
                  <p className="text-[11.5px] text-[var(--pub-muted)]">
                    Estimasi Awal ({active.days} · DP 50%)
                  </p>
                  <p className="text-[22px] font-bold text-[var(--pub-ink)] tabular-nums">
                    {formatRupiah(estimatedPrice)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/konsultasi?layanan=${encodeURIComponent(active.service)}`}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--pub-border-strong)] bg-[var(--pub-surface)] px-4 text-[13px] font-semibold text-[var(--pub-ink)] hover:border-[#ff4632]"
                  >
                    <span>Bawa ke Brief</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#ff4632] px-4 text-[13px] font-semibold text-white hover:bg-[#e53a27]"
                  >
                    <span>Diskusi Arah Ini</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
