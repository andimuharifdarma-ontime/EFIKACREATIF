"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { ScrollReveal } from "./ScrollReveal";
import { WorkflowPreviewCard } from "./interactions/WorkflowPreviewCard";

const STEPS = [
  {
    num: "01",
    title: "Obrolan & Arah Visual",
    description:
      "Mulai dari cerita bisnis Anda — eksplorasi referensi bersama Efika AI atau ngobrol langsung dengan tim kami sebelum menentukan ruang lingkup.",
  },
  {
    num: "02",
    title: "Ruang Kerja & Kesepakatan Rapi",
    description:
      "Ruang lingkup, jadwal pengerjaan, hingga opsi kerahasiaan NDA disepakati tertulis agar proses kreatif berjalan nyaman dan terukur.",
  },
  {
    num: "03",
    title: "Kolaborasi & Serah Terima Aset",
    description:
      "Pantau perkembangan tiap milestone di ruang kerja klien, kirim catatan revisi langsung ke desainer, hingga seluruh berkas final siap digunakan.",
  },
];

export function ProcessBentoSection() {
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <section
      aria-labelledby="process-heading"
      className="bg-[#111113] text-[#faf8f5] border-y border-white/10"
    >
      <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-[72px] lg:py-28 space-y-12">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="space-y-3 max-w-2xl">
              <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#ff8528] tabular-nums">
                [ 05 ] Cara Kami Bekerja
              </p>
              <h2
                id="process-heading"
                className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-white"
              >
                Tenang, terukur, dan{" "}
                <span className="font-editorial-italic text-[#ff8528] text-[1.12em]">
                  kolaboratif
                </span>{" "}
                sampai akhir.
              </h2>
            </div>
            <p className="max-w-md text-[14.5px] leading-relaxed text-white/60">
              Alur kerja studio kami dirancang agar pemilik bisnis bisa fokus bertumbuh, sementara
              progres, revisi, dan berkas final tetap tertata rapi.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6 border-t border-white/12">
            {STEPS.map((step, idx) => {
              const isActive = idx === activeIdx;
              return (
                <motion.button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  onPointerEnter={() => setActiveIdx(idx)}
                  onViewportEnter={() => setActiveIdx(idx)}
                  viewport={{ amount: 0.65 }}
                  className={cn(
                    "group flex w-full flex-col gap-3 border-b border-white/12 py-7 text-left transition-opacity duration-200 cursor-pointer sm:px-3",
                    isActive ? "opacity-100" : "opacity-45 hover:opacity-80",
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={cn(
                        "text-[13px] font-bold tabular-nums",
                        isActive ? "text-[#ff4632]" : "text-white/45",
                      )}
                    >
                      Tahap {step.num}
                    </span>
                    <span
                      className={cn(
                        "h-1.5 rounded-full transition-[width,background-color] duration-300",
                        isActive ? "w-8 bg-[#ff4632]" : "w-2 bg-white/25",
                      )}
                    />
                  </div>
                  <h3 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-white">
                    {step.title}
                  </h3>
                  <p className="text-[14.5px] leading-[1.65] text-white/65">
                    {step.description}
                  </p>
                </motion.button>
              );
            })}
          </div>

          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <WorkflowPreviewCard stepIndex={activeIdx} />
          </div>
        </div>
      </div>
    </section>
  );
}
