"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  FolderKanban,
  MessageSquarePlus,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { useDemoState } from "@/lib/data/demo-store";
import { canDownloadMasterFile } from "@/lib/domain/business-rules";
import { getStatusBadgeProps } from "@/lib/domain/status-badges";
import { formatDateTimeWib } from "@/lib/utils";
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
  const openRevisions = state.revisions.filter(
    (r) => clientProjects.some((p) => p.id === r.projectId) && r.status !== "selesai",
  );
  const unlockedProjects = clientProjects.filter((p) => canDownloadMasterFile(p).allowed);
  const unpaidCount = clientProjects.filter((p) => p.paymentStatus !== "paid_full").length;
  const nextMeeting = state.meetings.find((m) => m.clientName === "Andi Pratama");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-efika-coral">
            C-01 · Workspace Klien Efika Creative
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-efika-ink">
            Halo, Andi Pratama
          </h1>
          <p className="mt-1 text-sm text-efika-secondary">
            Pantau progres desain, tinjau preview Figma/Drive, dan kelola serah terima file final Anda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="ghost" size="sm" onClick={() => setSimulateEmpty((v) => !v)}>
            {simulateEmpty ? "Kembali ke Data Aktif" : "Simulasi C-09 Kosong"}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setBookingOpen(true)}>
            <CalendarClock className="h-4 w-4" strokeWidth={1.75} />
            Booking Meeting
          </Button>
          <Button variant="coral" size="sm" onClick={() => setRevisionOpen(true)}>
            <MessageSquarePlus className="h-4 w-4" strokeWidth={1.75} />
            Ajukan Revisi
          </Button>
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
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card className="p-4">
              <p className="text-xs text-efika-muted">Proyek Aktif</p>
              <p className="mt-1.5 text-2xl font-bold text-efika-ink tabular-nums">
                {activeProjects.length}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-efika-muted">Revisi Berjalan</p>
              <p className="mt-1.5 text-2xl font-bold text-efika-coral tabular-nums">
                {openRevisions.length}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-efika-muted">Menunggu Pelunasan</p>
              <p className="mt-1.5 text-2xl font-bold text-efika-ink tabular-nums">
                {unpaidCount}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-efika-muted">Master File Terbuka</p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-700 tabular-nums">
                {unlockedProjects.length}
              </p>
            </Card>
          </div>

          {spotlight && (
            <ClientSpotlightCard project={spotlight} onInspectLock={setLockedProject} />
          )}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-efika-ink">Jadwal Meeting Terdekat</h3>
                <Link href="/client/jadwal" className="text-xs font-semibold text-efika-coral hover:underline">
                  Lihat semua
                </Link>
              </div>
              {nextMeeting ? (
                <div className="rounded-xl border border-efika-border bg-efika-canvas p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-sm text-efika-ink">{nextMeeting.title}</p>
                    <StatusBadge {...getStatusBadgeProps(nextMeeting.status)} />
                  </div>
                  <p className="text-xs text-efika-secondary">
                    {nextMeeting.projectCode} · {formatDateTimeWib(nextMeeting.scheduledAt)}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-efika-muted">Belum ada jadwal meeting mendatang.</p>
              )}
            </Card>

            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-efika-ink">Siap Diunduh (Lunas 100%)</h3>
                <Link href="/client/pembayaran" className="text-xs font-semibold text-efika-coral hover:underline">
                  Buka Serah Terima
                </Link>
              </div>
              {unlockedProjects.map((done) => (
                <div
                  key={done.id}
                  className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-efika-ink truncate">
                      {done.code} · {done.brandName}
                    </p>
                    <p className="text-xs text-emerald-800 flex items-center gap-1 mt-0.5">
                      <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Master .ZIP, Figma &amp; Drive Final Terbuka
                    </p>
                  </div>
                  <Link href="/client/pembayaran">
                    <Button variant="dark" size="sm">Unduh</Button>
                  </Link>
                </div>
              ))}
            </Card>
          </div>
        </>
      )}

      <RequestRevisionModal open={revisionOpen} onClose={() => setRevisionOpen(false)} projects={clientProjects} />
      <BookingMeetingModal open={bookingOpen} onClose={() => setBookingOpen(false)} projects={clientProjects} />
      <MasterFileLockedModal open={Boolean(lockedProject)} onClose={() => setLockedProject(null)} project={lockedProject} />
    </div>
  );
}
