"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollReveal } from "../ScrollReveal";

const INDUSTRIES = [
  {
    id: "fnb",
    name: "F&B & Specialty Coffee",
    headline: "Visual yang menggugah selera dan langsung dikenali di rak retail.",
    approach:
      "Kami menyusun hierarki rasa, aroma, dan informasi kemasan agar pembeli memahami karakter produk dalam 3 detik pertama.",
    deliverables: ["Identitas Merek & Logo", "Kemasan Pouch / Cup CMYK", "Menu & Collateral Gerai"],
    swatches: ["#2C1E1A", "#C85A32", "#EFE6DC", "#FF4632"],
    image: "/images/figma/hero-showreel-kopi-senja.png",
  },
  {
    id: "beauty",
    name: "Skincare & Wellness",
    headline: "Keanggunan tenang dengan ruang napas lega yang membangun rasa percaya.",
    approach:
      "Tipografi ringan, palet botani bersih, dan sistem kode warna per varian SKU agar lini produk terlihat premium sekaligus mudah dibedakan.",
    deliverables: ["Sistem Identitas Visual", "Desain Botol & Box Retail", "Konten Visual Peluncuran"],
    swatches: ["#7C8F72", "#F7F3EC", "#2D2C2A", "#D69E5C"],
    image: "/images/figma/pf-bloom-skincare.png",
  },
  {
    id: "kuliner",
    name: "Kuliner Nusantara",
    headline: "Warisan cita rasa lokal yang dikemas modern tanpa kehilangan kehangatannya.",
    approach:
      "Memadukan ilustrasi ekspresif dan warna rempah tegas agar produk tradisional siap masuk ke ritel modern dan pasar oleh-oleh nasional.",
    deliverables: ["Label Kemasan Jar / Box", "Ilustrasi Karakter Rasa", "Panduan Visual Sosial Media"],
    swatches: ["#C93B2B", "#E6A82E", "#1F1D1B", "#EFE4D4"],
    image: "/images/figma/pf-dapoer-rasa.png",
  },
  {
    id: "eduhealth",
    name: "Edukasi & Kesehatan",
    headline: "Menyederhanakan informasi kompleks menjadi cerita gerak yang ramah ditonton.",
    approach:
      "Lewat desain karakter 2D dan animasi explainer terstruktur, pesan edukasi maupun kampanye produk lebih cepat dipahami audiens luas.",
    deliverables: ["Desain Karakter & Storyboard", "Video Animasi 2D Explainer", "Motion Assets Kampanye"],
    swatches: ["#0056F3", "#FF4632", "#FFB32C", "#F5F7FA"],
    image: "/images/figma/pf-nutrify-2d.png",
  },
];

export function IndustryFocusSection() {
  const reduced = useReducedMotion();
  const [activeId, setActiveId] = useState(INDUSTRIES[0].id);
  const active = INDUSTRIES.find((i) => i.id === activeId) ?? INDUSTRIES[0];

  return (
    <section
      aria-labelledby="industry-heading"
      className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-[72px] lg:py-24"
    >
      <div className="border-t border-[var(--pub-border)] pt-14 space-y-12">
        <ScrollReveal>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-4">
              <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#ff4632] tabular-nums">
                [ 04 ] Sektor &amp; Pendekatan
              </p>
            </div>
            <div className="lg:col-span-8">
              <h2
                id="industry-heading"
                className="text-3xl sm:text-[40px] font-bold tracking-[-0.03em] leading-[1.12] text-[var(--pub-ink)]"
              >
                Setiap industri punya bahasa visualnya sendiri —{" "}
                <span className="text-[var(--pub-muted)] font-normal">
                  kami menyesuaikan pendekatan, bukan mendaur ulang gaya.
                </span>
              </h2>
            </div>
          </div>
        </ScrollReveal>

        {/* ATM Kretya: Left 4-col Focus List / Right 8-col Dynamic Editorial Stage */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-4 space-y-1 border-t border-[var(--pub-border)]">
            {INDUSTRIES.map((sector) => {
              const isSelected = sector.id === active.id;
              return (
                <button
                  key={sector.id}
                  type="button"
                  onClick={() => setActiveId(sector.id)}
                  onPointerEnter={() => setActiveId(sector.id)}
                  className={cn(
                    "relative flex w-full items-center justify-between border-b border-[var(--pub-border)] py-4.5 text-left transition-colors cursor-pointer",
                    isSelected
                      ? "text-[var(--pub-ink)]"
                      : "text-[var(--pub-muted)] hover:text-[var(--pub-ink)]",
                  )}
                >
                  <span className="text-[17px] sm:text-[19px] font-bold tracking-tight">
                    {sector.name}
                  </span>
                  {isSelected && (
                    <motion.span
                      layoutId="industry-active-dot"
                      transition={
                        reduced
                          ? { duration: 0.1 }
                          : { type: "spring", stiffness: 460, damping: 34 }
                      }
                      className="h-2.5 w-2.5 rounded-full bg-[#ff4632]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                className="grid grid-cols-1 gap-6 rounded-[24px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-5 sm:p-7 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-6 h-[240px] sm:h-[290px] overflow-hidden rounded-[16px] bg-[#141416]">
                  <img
                    src={active.image}
                    alt={`${active.name} — Efika Creative`}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="md:col-span-6 space-y-4">
                  <p className="text-[18px] font-bold leading-snug text-[var(--pub-ink)]">
                    {active.headline}
                  </p>
                  <p className="text-[13.5px] leading-[1.6] text-[var(--pub-secondary)]">
                    {active.approach}
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--pub-muted)]">
                      Nuansa:
                    </span>
                    <div className="flex items-center gap-1.5">
                      {active.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="h-5 w-5 rounded-full border border-black/10"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {active.deliverables.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-[var(--pub-border)] bg-[var(--pub-bg)] px-3 py-1 text-[11.5px] font-medium text-[var(--pub-secondary)]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>

                  <div className="pt-1">
                    <Link
                      href={`/konsultasi?layanan=${encodeURIComponent(active.name)}`}
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#ff4632] hover:underline"
                    >
                      <span>Diskusikan proyek di sektor ini</span>
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
