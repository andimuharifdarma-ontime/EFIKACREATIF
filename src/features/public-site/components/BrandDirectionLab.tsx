"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollReveal } from "./ScrollReveal";

const DIRECTIONS = [
  {
    id: "editorial",
    code: "01",
    name: "Warm Editorial",
    reference: "Kopi Senja Roastery",
    slug: "kopi-senja-roastery",
    discipline: "Visual Brand Identity",
    mood: "Hangat, artisanal, kontras tipografi tajam untuk pengalaman ritel modern.",
    craftNote: "Kertas uncoated hangat, komposisi lega, karakter huruf tegas.",
    image: "/images/figma/hero-showreel-kopi-senja.png",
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
    slug: "bloom-skincare-essentials",
    discipline: "Kemasan & Visual System",
    mood: "Tenang, bersih, ruang napas tinggi untuk brand kecantikan & wellness.",
    craftNote: "Finishing matte halus, hierarki tipografi ringan, nuansa organik.",
    image: "/images/figma/pf-bloom-skincare.png",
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
    slug: "dapoer-rasa-nusantara",
    discipline: "Kemasan Retail",
    mood: "Kode warna varian tegas, ilustratif, langsung terbaca dari jarak pandang rak.",
    craftNote: "Ilustrasi tekstur rempah, aksen warna pekat, keterbacaan instan.",
    image: "/images/figma/pf-dapoer-rasa.png",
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
    slug: "nutrify-2d-campaign",
    discipline: "Animasi 2D & Motion",
    mood: "Karakter ekspresif & ritme gerak lincah untuk kampanye digital & explainer.",
    craftNote: "Siluet karakter bersahabat, transisi elastis, ritme visual dinamis.",
    image: "/images/figma/pf-nutrify-2d.png",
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
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const active = DIRECTIONS.find((d) => d.id === selectedId) ?? DIRECTIONS[0];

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
    <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-[72px] lg:py-24">
      <ScrollReveal variant="scale">
        <div className="rounded-[28px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-6 sm:p-10 space-y-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-1.5">
              <p className="text-[12.5px] font-semibold text-[#ff4632]">
                Studio Moodboard · Interaktif
              </p>
              <h2 className="text-3xl sm:text-[38px] font-bold tracking-[-0.025em] leading-[1.12] text-[var(--pub-ink)]">
                Eksplorasi rasa visual sebelum memulai cerita brand.
              </h2>
            </div>

            <p className="max-w-sm text-[13.5px] leading-relaxed text-[var(--pub-secondary)]">
              Pilih karakter di bawah untuk merasakan atmosfer, palet warna (klik untuk salin
              HEX), dan pendekatan material dari studi kasus kami.
            </p>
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
                      <span className="text-[12px] text-[var(--pub-muted)]">{dir.discipline}</span>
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
                <div className="relative h-[250px] sm:h-[320px] w-full overflow-hidden rounded-[16px] bg-[#141416]">
                  <img
                    key={active.id}
                    src={active.image}
                    alt={active.reference}
                    className="h-full w-full object-cover transition-all duration-500"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[11.5px] font-medium text-white backdrop-blur-md">
                    Studi Kasus: {active.reference}
                  </span>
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
                  <div className="max-w-md space-y-0.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--pub-muted)]">
                      Catatan Material &amp; Tipografi
                    </p>
                    <p className="text-[13.5px] text-[var(--pub-ink)]">{active.craftNote}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/portofolio/${active.slug}`}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--pub-border-strong)] bg-[var(--pub-surface)] px-4 text-[13px] font-semibold text-[var(--pub-ink)] hover:border-[#ff4632] transition-colors"
                    >
                      <span>Lihat Studi Kasus</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={`/konsultasi?layanan=${encodeURIComponent(active.discipline)}`}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--pub-pill-bg)] px-4 text-[13px] font-semibold text-[var(--pub-pill-ink)] hover:opacity-90 transition-opacity"
                    >
                      <span>Simpan Arah Ini</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
