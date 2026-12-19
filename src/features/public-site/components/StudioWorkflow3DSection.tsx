"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowUpRight } from "lucide-react";

interface WorkflowStage {
  step: string;
  tag: string;
  title: string;
  description: string;
  deliverable: string;
  image: string;
  surfaceClass: string;
  dark?: boolean;
}

const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    step: "01",
    tag: "Konsultasi & Estimasi",
    title: "Brief Jelas Tanpa Ribet",
    description:
      "Ceritakan kebutuhan brand, kemasan, atau animasi Anda. Tim Efika memetakan arah visual, timeline kerja, dan penawaran transparan sebelum produksi berjalan.",
    deliverable: "Ringkasan brief · Estimasi waktu · Penawaran resmi PDF",
    image: "/images/figma/editorial-brand-book.webp",
    surfaceClass: "bg-[var(--pub-surface)] border-[var(--pub-border-strong)] text-[var(--pub-ink)]",
  },
  {
    step: "02",
    tag: "Komitmen & Akses",
    title: "DP 50% & Portal Langsung Aktif",
    description:
      "Setelah penawaran disetujui, pembayaran DP dilakukan lewat tautan deal privat. Akses ruang proyek klien langsung aktif untuk memantau progres secara real-time.",
    deliverable: "Tautan deal privat · Kwitansi otomatis · Ruang pantau proyek",
    image: "/images/figma/editorial-packaging-craft.webp",
    surfaceClass: "bg-[var(--pub-surface-soft)] border-[var(--pub-border-strong)] text-[var(--pub-ink)]",
  },
  {
    step: "03",
    tag: "Produksi Studio",
    title: "Revisi Terarah Langsung ke Desainer",
    description:
      "Setiap tahap konsep dan pratinjau dikirim rapi. Anda dapat memberi masukan langsung ke tim desainer Bandung kami agar eksekusi tetap presisi tanpa miskomunikasi.",
    deliverable: "Pratinjau bertahap · Riwayat revisi rapi · Meeting terjadwal",
    image: "/images/figma/pf-bloom-skincare.webp",
    surfaceClass: "bg-[var(--pub-surface)] border-[var(--pub-border-strong)] text-[var(--pub-ink)]",
  },
  {
    step: "04",
    tag: "Serah Terima Final",
    title: "File Master Penuh Siap Produksi",
    description:
      "Saat desain final disetujui dan pelunasan diverifikasi, seluruh paket file master terbuka penuh—siap naik cetak maupun dipakai langsung di kanal digital.",
    deliverable: "Master vector AI/PDF · Paket PNG/SVG · Panduan pemakaian",
    image: "/images/figma/hero-showreel-kopi-senja.webp",
    surfaceClass: "bg-[#161618] border-white/12 text-[#faf8f5]",
    dark: true,
  },
];

function Stacking3DCard({
  stage,
  index,
  reduced,
}: {
  stage: WorkflowStage;
  index: number;
  reduced: boolean | null;
}) {
  const cardWrapRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardWrapRef,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    mass: 0.35,
  });

  // 3D sculptural tilt on enter (10deg -> 0deg) and subtle recede (-6deg, scale 0.94) as next card rises over it
  const rotateX = useTransform(smooth, [0, 0.34, 0.72, 1], reduced ? [0, 0, 0, 0] : [11, 0, 0, -7]);
  const scale = useTransform(smooth, [0, 0.32, 0.72, 1], reduced ? [1, 1, 1, 1] : [0.95, 1, 1, 0.93]);
  const opacity = useTransform(smooth, [0, 0.22, 0.84, 1], reduced ? [1, 1, 1, 1] : [0.65, 1, 1, 0.78]);

  return (
    <div
      ref={cardWrapRef}
      style={{
        top: `${96 + index * 22}px`,
        perspective: "1200px",
      }}
      className="lg:sticky"
    >
      <motion.article
        style={{ rotateX, scale, opacity, transformStyle: "preserve-3d" }}
        className={`rounded-[22px] border p-6 sm:p-8 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.22)] will-change-transform ${stage.surfaceClass}`}
      >
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-12 sm:items-center">
          <div className="sm:col-span-8 space-y-3.5">
            <div className="flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.12em]">
              <span className="text-[#ff4632] tabular-nums">{stage.step}</span>
              <span className={stage.dark ? "text-white/50" : "text-[var(--pub-muted)]"}>
                {stage.tag}
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-bold tracking-tight leading-snug">
              {stage.title}
            </h3>

            <p
              className={`text-[14.5px] leading-relaxed ${
                stage.dark ? "text-white/70" : "text-[var(--pub-secondary)]"
              }`}
            >
              {stage.description}
            </p>

            <p
              className={`pt-2 border-t text-[12.5px] font-medium ${
                stage.dark
                  ? "border-white/10 text-white/55"
                  : "border-[var(--pub-border)] text-[var(--pub-muted)]"
              }`}
            >
              {stage.deliverable}
            </p>
          </div>

          <div className="sm:col-span-4">
            <div className="aspect-[4/3] sm:aspect-[4/5] w-full overflow-hidden rounded-[14px] bg-black/10">
              <img
                src={stage.image}
                alt={`${stage.title} — Efika Creative`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export function StudioWorkflow3DSection() {
  const reduced = useReducedMotion();

  return (
    <section
      aria-labelledby="workflow-heading"
      className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-14 lg:py-28"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Left Sticky Studio Clarity Column */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28 space-y-6">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--pub-muted)]">
              Alur Kerja Studio
            </p>

            <h2
              id="workflow-heading"
              className="text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.08] tracking-[-0.03em] text-[var(--pub-ink)]"
            >
              Terstruktur dari ide awal hingga{" "}
              <span className="font-editorial-italic text-[#ff4632] text-[1.12em]">
                file master.
              </span>
            </h2>

            <p className="text-[15.5px] leading-relaxed text-[var(--pub-secondary)] max-w-md">
              Setiap proyek di Efika Creative berjalan dengan tahapan jelas, biaya transparan, dan
              komunikasi langsung bersama desainer—tanpa proses yang membingungkan.
            </p>

            <dl className="grid grid-cols-3 gap-4 border-t border-[var(--pub-border)] pt-6">
              <div>
                <dt className="text-[12px] text-[var(--pub-muted)]">Skema Awal</dt>
                <dd className="mt-1 text-[16px] font-bold text-[var(--pub-ink)] tabular-nums">
                  DP 50%
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[var(--pub-muted)]">Kolaborasi</dt>
                <dd className="mt-1 text-[16px] font-bold text-[var(--pub-ink)]">
                  Langsung Tim
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[var(--pub-muted)]">Serah Terima</dt>
                <dd className="mt-1 text-[16px] font-bold text-[var(--pub-ink)]">
                  Full Master
                </dd>
              </div>
            </dl>

            <div className="pt-2 flex flex-wrap items-center gap-6">
              <Link
                href="/konsultasi"
                className="group inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-[var(--pub-ink)] border-b border-[var(--pub-ink)] pb-1 hover:text-[#ff4632] hover:border-[#ff4632] transition-colors"
              >
                <span>Jadwalkan Diskusi</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link
                href="/layanan"
                className="text-[14px] font-medium text-[var(--pub-secondary)] hover:text-[var(--pub-ink)] transition-colors"
              >
                Lihat Paket Layanan →
              </Link>
            </div>
          </div>
        </div>

        {/* Right 3D Scroll-Stacking Cards */}
        <div className="lg:col-span-7 space-y-6 lg:space-y-8">
          {WORKFLOW_STAGES.map((stage, idx) => (
            <Stacking3DCard key={stage.step} stage={stage} index={idx} reduced={reduced} />
          ))}
        </div>
      </div>
    </section>
  );
}
