"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  Download,
  FolderKanban,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useDemoState } from "@/lib/data/demo-store";
import { canDownloadMasterFile } from "@/lib/domain/business-rules";
import { buildWhatsAppUrl, formatDateId } from "@/lib/utils";
import { DEMO_CLIENT_ID } from "@/features/client-portal/constants";
import { ClientSpotlightCard } from "@/features/client-portal/components/ClientSpotlightCard";
import { RequestRevisionModal } from "@/features/client-portal/components/RequestRevisionModal";
import { BookingMeetingModal } from "@/features/client-portal/components/BookingMeetingModal";
import { MasterFileLockedModal } from "@/features/client-portal/components/MasterFileLockedModal";
import type { ProjectRecord } from "@/lib/domain/types";

export default function ClientOverviewPage() {
  const { state } = useDemoState();
  const [simulateEmpty, setSimulateEmpty] = useState(false);
  const [revisionOpen, setRevisionOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [lockedProject, setLockedProject] = useState<ProjectRecord | null>(null);

  const clientProjects = simulateEmpty
    ? []
    : state.projects.filter((p) => p.clientId === DEMO_CLIENT_ID);
  const activeProjects = clientProjects.filter((p) => p.status !== "selesai");
  const spotlight = activeProjects[0] ?? clientProjects[0] ?? null;
  const doneProjects = clientProjects.filter((p) => canDownloadMasterFile(p).allowed);
  const reviewCount = clientProjects.filter(
    (p) => p.status === "revisi" || p.status === "menunggu_review",
  ).length;

  const waUrl = buildWhatsAppUrl(
    "Halo Admin Efika Creative, saya Andi Pratama ingin menanyakan update proyek saya di Portal Klien.",
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.015em] text-[#1c1c1e]">
            Selamat datang kembali, Andi Pratama
          </h1>
          <p className="text-[14px] text-[#57534e]">
            Pantau progres pengerjaan proyek Anda secara real-time tanpa perlu konfirmasi berulang.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSimulateEmpty((v) => !v)}
            className="rounded-[10px] border border-[#e4ddd6] bg-[#faf8f5] px-3 py-2 text-[12px] font-semibold text-[#8a847d] hover:text-[#1c1c1e] cursor-pointer"
          >
            {simulateEmpty ? "Kembali ke Data Aktif" : "State Klien Baru (C-09)"}
          </button>
          <button
            type="button"
            onClick={() => setBookingOpen(true)}
            className="inline-flex items-center gap-2 rounded-[10px] border border-[#e4ddd6] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#1c1c1e] hover:bg-[#f4ece6] cursor-pointer"
          >
            <span>Ajukan Meeting</span>
            <Calendar className="h-[15px] w-[15px]" strokeWidth={1.85} />
          </button>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-[10px] bg-[#ff4632] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#e53a27]"
          >
            <span>Hubungi Admin WA</span>
            <ArrowUpRight className="h-[15px] w-[15px]" strokeWidth={2} />
          </a>
        </div>
      </div>

      {clientProjects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" strokeWidth={1.75} />}
          title="Belum Ada Proyek Aktif di Portal Anda (C-09)"
          description="Akun Anda sudah aktif, namun saat ini belum ada pesanan desain yang berjalan. Ajukan konsultasi proyek baru atau hubungi Admin untuk membuat tautan penawaran."
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              <Link href="/konsultasi">
                <Button variant="coral">
                  <Sparkles className="h-4 w-4" strokeWidth={1.75} />
                  Ajukan Konsultasi Baru
                </Button>
              </Link>
              <Button variant="outline" onClick={() => setSimulateEmpty(false)}>
                Tampilkan Proyek Demo
              </Button>
            </div>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-[14px] border border-[#e4ddd6] bg-white p-[18px] space-y-1.5">
              <p className="text-[12.5px] font-medium text-[#8a847d]">Total Proyek</p>
              <p className="text-[28px] font-bold text-[#1c1c1e] tabular-nums">{clientProjects.length}</p>
              <p className="text-[12px] text-[#57534e]">Seluruh inisiatif desain Anda</p>
            </div>
            <div className="rounded-[14px] border border-[#e4ddd6] bg-white p-[18px] space-y-1.5">
              <p className="text-[12.5px] font-medium text-[#8a847d]">Sedang Dikerjakan</p>
              <p className="text-[28px] font-bold text-[#ff4632] tabular-nums">{activeProjects.length}</p>
              <p className="text-[12px] text-[#57534e]">Aktif di studio Efika Creative</p>
            </div>
            <div className="rounded-[14px] border border-[#e4ddd6] bg-white p-[18px] space-y-1.5">
              <p className="text-[12.5px] font-medium text-[#8a847d]">Menunggu Persetujuan</p>
              <p className="text-[28px] font-bold text-[#b45309] tabular-nums">{reviewCount}</p>
              <p className="text-[12px] text-[#57534e]">Draft v2 Kopi Senja siap ditinjau</p>
            </div>
            <div className="rounded-[14px] border border-[#e4ddd6] bg-white p-[18px] space-y-1.5">
              <p className="text-[12.5px] font-medium text-[#8a847d]">Proyek Selesai</p>
              <p className="text-[28px] font-bold text-[#15803d] tabular-nums">{doneProjects.length}</p>
              <p className="text-[12px] text-[#57534e]">Lunas 100% · Master .ZIP siap unduh</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              {spotlight && (
                <ClientSpotlightCard project={spotlight} onInspectLock={setLockedProject} />
              )}
            </div>

            <div className="lg:col-span-4 space-y-[18px]">
              <div className="rounded-[16px] border border-[#e4ddd6] bg-white p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[16px] font-bold text-[#1c1c1e]">
                    Mendekati Deadline ({activeProjects.length})
                  </h3>
                  <span className="rounded-[6px] bg-[#fef2f2] px-2.5 py-1 text-[11.5px] font-semibold text-[#dc2626]">
                    Perlu Tinjauan
                  </span>
                </div>
                <div className="space-y-2.5">
                  {activeProjects.map((prj) => (
                    <Link
                      key={prj.id}
                      href={`/client/proyek/${prj.id}`}
                      className="block rounded-[10px] border border-[#e4ddd6] bg-[#faf8f5] p-3 hover:border-[#ff4632] transition-colors"
                    >
                      <p className="text-[13.5px] font-bold text-[#1c1c1e]">
                        {prj.brandName} ({prj.code})
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#57534e]">
                        Deadline: {formatDateId(prj.deadlineAt)} · Progres {prj.progressPct}%
                      </p>
                    </Link>
                  ))}
                </div>
              </div>

              {doneProjects[0] && (
                <div className="rounded-[16px] border border-[#e4ddd6] bg-white p-5 space-y-3">
                  <span className="inline-flex rounded-[6px] bg-[#ecfdf3] px-2.5 py-1 text-[11.5px] font-semibold text-[#15803d]">
                    Arsip Proyek Selesai · Lunas 100%
                  </span>
                  <h3 className="text-[15px] font-bold text-[#1c1c1e]">
                    {doneProjects[0].title}
                  </h3>
                  <p className="text-[12.5px] leading-[1.45] text-[#57534e]">
                    Selesai 100% &amp; Pelunasan terverifikasi. Seluruh aset cetak dan vektor siap diunduh.
                  </p>
                  <a
                    href={`/api/projects/${doneProjects[0].id}/download-master`}
                    className="inline-flex items-center gap-2 rounded-[10px] bg-[#15803d] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#166534]"
                  >
                    <span>Unduh Aset Final (.ZIP)</span>
                    <Download className="h-[15px] w-[15px]" strokeWidth={2} />
                  </a>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      <RequestRevisionModal open={revisionOpen} onClose={() => setRevisionOpen(false)} projects={clientProjects} />
      <BookingMeetingModal open={bookingOpen} onClose={() => setBookingOpen(false)} projects={clientProjects} />
      <MasterFileLockedModal open={Boolean(lockedProject)} onClose={() => setLockedProject(null)} project={lockedProject} />
    </div>
  );
}
