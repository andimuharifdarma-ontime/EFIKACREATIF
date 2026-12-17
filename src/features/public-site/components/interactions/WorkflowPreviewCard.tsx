"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckCircle2, FileCheck2, Lock, MessageSquareText, Sparkles } from "lucide-react";

interface WorkflowPreviewCardProps {
  stepIndex: number;
}

export function WorkflowPreviewCard({ stepIndex }: WorkflowPreviewCardProps) {
  const reduced = useReducedMotion();

  return (
    <div className="overflow-hidden rounded-[24px] border border-white/12 bg-[#18181b] p-6 sm:p-7 shadow-2xl">
      <div className="flex items-center justify-between border-b border-white/10 pb-4 text-[12px]">
        <span className="font-semibold text-white/80">Ruang Kerja Efika Creative</span>
        <span className="rounded-full bg-white/8 px-2.5 py-0.5 font-semibold text-[#ff8528] tabular-nums">
          Tahap 0{stepIndex + 1} / 03
        </span>
      </div>

      <div className="pt-6 min-h-[270px] flex flex-col justify-between">
        <AnimatePresence mode="wait">
          {stepIndex === 0 && (
            <motion.div
              key="wf-0"
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
              className="space-y-4"
            >
              <div className="flex items-center gap-2.5 text-[#ff4632] text-[13px] font-semibold">
                <Sparkles className="h-4 w-4" />
                <span>Eksplorasi Brief &amp; Arah Visual</span>
              </div>
              <div className="rounded-[16px] border border-white/10 bg-white/[0.04] p-4 space-y-2.5">
                <p className="text-[12px] text-white/50">Catatan Calon Klien</p>
                <p className="text-[14px] leading-relaxed text-white/90">
                  &ldquo;Kami ingin merapikan logo dan kemasan kopi 250g dengan nuansa hangat agar
                  mudah dibedakan di rak retail.&rdquo;
                </p>
              </div>
              <div className="rounded-[16px] border border-[#ff4632]/30 bg-[#ff4632]/10 p-4 space-y-1">
                <p className="text-[11.5px] font-semibold text-[#ff8528]">Rekomendasi Studio</p>
                <p className="text-[13.5px] text-white/85">
                  Visual Brand Identity + Packaging System · Estimasi 2–3 Minggu · Diskusi awal
                  tanpa wajib daftar akun.
                </p>
              </div>
            </motion.div>
          )}

          {stepIndex === 1 && (
            <motion.div
              key="wf-1"
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
              className="space-y-4"
            >
              <div className="flex items-center gap-2.5 text-[#ff8528] text-[13px] font-semibold">
                <FileCheck2 className="h-4 w-4" />
                <span>Tautan Penawaran, SOP &amp; Proteksi NDA</span>
              </div>
              <div className="rounded-[16px] border border-white/10 bg-white/[0.04] p-4 space-y-3">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-semibold text-white">Persetujuan SOP Digital</span>
                  <span className="inline-flex items-center gap-1 text-emerald-400 text-[12px] font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Disetujui
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[13px]">
                  <span className="font-semibold text-white">Opsi Kerahasiaan NDA</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#ff8528]">
                    <Lock className="h-3 w-3" /> Privat Aktif
                  </span>
                </div>
              </div>
              <p className="text-[13px] leading-relaxed text-white/60">
                Begitu DP 50% terverifikasi, akun Portal Klien Anda langsung aktif otomatis dan
                brief final diteruskan ke Tim Desain.
              </p>
            </motion.div>
          )}

          {stepIndex === 2 && (
            <motion.div
              key="wf-2"
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
              className="space-y-4"
            >
              <div className="flex items-center gap-2.5 text-emerald-400 text-[13px] font-semibold">
                <MessageSquareText className="h-4 w-4" />
                <span>Revisi Langsung Desainer &amp; Serah Terima Master</span>
              </div>
              <div className="rounded-[16px] border border-white/10 bg-white/[0.04] p-4 space-y-3">
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="text-white/70">Progres Milestone Proyek</span>
                  <span className="font-bold text-white tabular-nums">5 / 5 Selesai</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-full rounded-full bg-gradient-to-r from-[#ff4632] to-[#ff8528]" />
                </div>
                <div className="flex items-center justify-between pt-1 text-[12px] text-white/65">
                  <span>Revisi langsung terhubung ke Desainer PIC</span>
                  <span className="font-semibold text-emerald-400">Master .ZIP Siap</span>
                </div>
              </div>
              <p className="text-[13px] leading-relaxed text-white/60">
                Semua riwayat versi, preview desain, dan arsip final tersimpan rapi dalam satu
                portal tanpa tercecer di riwayat chat.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
