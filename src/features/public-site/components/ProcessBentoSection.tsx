"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollReveal } from "./ScrollReveal";

const STEPS = [
  {
    num: "01",
    title: "Obrolan & Arah Visual",
    description:
      "Mulai dari cerita bisnis Anda — eksplorasi referensi bersama Efika AI atau ngobrol langsung dengan tim kami sebelum menentukan ruang lingkup.",
    image: "/images/figma/svc-brand-identity.png",
    caption: "Diskusi kebutuhan, karakter audiens, dan arah rasa visual tanpa perlu akun.",
    highlights: ["Tanya Efika AI 24/7 atau Form Brief", "Rekomendasi disiplin desain yang pas"],
  },
  {
    num: "02",
    title: "Ruang Kerja & Kesepakatan Rapi",
    description:
      "Ruang lingkup, jadwal pengerjaan, hingga opsi kerahasiaan NDA disepakati tertulis agar proses kreatif berjalan nyaman dan terukur.",
    image: "/images/figma/svc-graphic-packaging.png",
    caption: "Quotation resmi, persetujuan SOP digital, dan proteksi kerahasiaan NDA.",
    highlights: ["Tautan Penawaran & SOP tertulis", "Akun Portal Klien aktif otomatis pasca-DP"],
  },
  {
    num: "03",
    title: "Kolaborasi & Serah Terima Aset",
    description:
      "Pantau perkembangan tiap milestone di ruang kerja klien, kirim catatan revisi langsung ke desainer, hingga seluruh berkas final siap digunakan.",
    image: "/images/figma/svc-2d-animation.png",
    caption: "Revisi terstruktur langsung ke Tim Desain hingga serah terima berkas master.",
    highlights: ["5 tahap milestone transparan", "Master File siap cetak & digital (.ZIP)"],
  },
];

export function ProcessBentoSection() {
  const reduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const active = STEPS[activeIdx];

  return (
    <section
      aria-labelledby="process-heading"
      className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-[72px] lg:py-24 space-y-12"
    >
      <ScrollReveal>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-[12.5px] font-semibold text-[#ff4632]">Cara Kami Bekerja</p>
            <h2
              id="process-heading"
              className="text-3xl sm:text-[38px] font-bold tracking-[-0.025em] leading-[1.12] text-[var(--pub-ink)]"
            >
              Tenang, terukur, dan kolaboratif dari awal hingga akhir.
            </h2>
          </div>
          <p className="max-w-md text-[14px] leading-relaxed text-[var(--pub-secondary)]">
            Kami merapikan alur komunikasi, revisi, dan dokumentasi supaya Anda bisa fokus
            menumbuhkan bisnis tanpa repot mengejar file di ruang chat.
          </p>
        </div>
      </ScrollReveal>

      {/* Aceternity #5: Sticky Scroll Reveal */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-6 border-t border-[var(--pub-border)]">
          {STEPS.map((step, idx) => {
            const isActive = idx === activeIdx;
            return (
              <motion.button
                key={step.num}
                type="button"
                onClick={() => setActiveIdx(idx)}
                onPointerEnter={() => setActiveIdx(idx)}
                onViewportEnter={() => setActiveIdx(idx)}
                viewport={{ amount: 0.7 }}
                className={cn(
                  "group flex w-full flex-col gap-3 border-b border-[var(--pub-border)] py-7 text-left transition-colors cursor-pointer sm:px-3",
                  isActive ? "opacity-100" : "opacity-60 hover:opacity-90",
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={cn(
                      "text-[13px] font-bold tabular-nums transition-colors",
                      isActive ? "text-[#ff4632]" : "text-[var(--pub-muted)]",
                    )}
                  >
                    Tahap {step.num}
                  </span>
                  <span
                    className={cn(
                      "h-1.5 rounded-full transition-[width,background-color] duration-300",
                      isActive ? "w-8 bg-[#ff4632]" : "w-2 bg-[var(--pub-border-strong)]",
                    )}
                  />
                </div>
                <h3 className="text-[21px] sm:text-[23px] font-bold tracking-tight text-[var(--pub-ink)]">
                  {step.title}
                </h3>
                <p className="text-[14.5px] leading-[1.65] text-[var(--pub-secondary)]">
                  {step.description}
                </p>
              </motion.button>
            );
          })}
        </div>

        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="overflow-hidden rounded-[24px] border border-[var(--pub-border)] bg-[var(--pub-surface)] p-5 sm:p-6 space-y-5">
            <div className="relative h-[240px] sm:h-[300px] w-full overflow-hidden rounded-[16px] bg-[#141416]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={active.num}
                  src={active.image}
                  alt={`${active.title} — Efika Creative`}
                  initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                  className="h-full w-full object-cover"
                />
              </AnimatePresence>
              <span className="absolute top-3.5 left-3.5 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[11.5px] font-semibold text-white backdrop-blur-md tabular-nums">
                Tahap {active.num} / 03
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`meta-${active.num}`}
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                className="space-y-3"
              >
                <p className="text-[14.5px] font-semibold text-[var(--pub-ink)]">
                  {active.caption}
                </p>
                <div className="space-y-1.5">
                  {active.highlights.map((hl) => (
                    <p
                      key={hl}
                      className="flex items-center gap-2 text-[13.5px] text-[var(--pub-secondary)]"
                    >
                      <Check className="h-4 w-4 shrink-0 text-[#ff4632]" strokeWidth={2.2} />
                      <span>{hl}</span>
                    </p>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
