"use client";

import { useEffect, useState } from "react";
import { Calendar, Check, ExternalLink, Pencil, Video } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoState } from "@/lib/data/demo-store";
import type { MeetingRecord } from "@/lib/domain/types";
import { formatDateWib } from "@/lib/utils";
import {
  buildGoogleCalendarUrl,
  getMeetingProviderLabel,
  isValidMeetingUrl,
} from "@/lib/meetings/meet-url";
import { ConfirmMeetingModal } from "@/features/admin-ops/components/ConfirmMeetingModal";
import {
  GoogleCalendarConnectCard,
  type GoogleCalendarStatus,
} from "@/features/admin-ops/components/GoogleCalendarConnectCard";

export default function AdminSchedulePage() {
  const { state } = useDemoState();
  const [selectedMeeting, setSelectedMeeting] = useState<MeetingRecord | null>(null);
  const [googleStatus, setGoogleStatus] = useState<GoogleCalendarStatus | null>(null);
  const [flashNotice, setFlashNotice] = useState<string | null>(null);

  async function loadGoogleStatus() {
    try {
      const res = await fetch("/api/integrations/google/status", { cache: "no-store" });
      if (res.ok) {
        setGoogleStatus(await res.json());
      }
    } catch {
      // ignore transient network errors
    }
  }

  useEffect(() => {
    void loadGoogleStatus();
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const status = params.get("google");
      const reason = params.get("reason");
      if (status === "connected") {
        setFlashNotice("Google Calendar berhasil terhubung! Auto Google Meet sudah aktif.");
      } else if (status === "not_configured") {
        setFlashNotice("GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET belum diisi di file .env.");
      } else if (status === "denied") {
        setFlashNotice("Akses Google Calendar dibatalkan oleh pengguna.");
      } else if (status === "invalid_state") {
        setFlashNotice("Sesi OAuth kedaluwarsa. Silakan coba hubungkan ulang.");
      } else if (status === "error") {
        setFlashNotice(`Gagal menghubungkan Google Calendar: ${reason || "Coba lagi."}`);
      }
    }
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-efika-blue">
            A-06 · Jadwal Meeting WIB &amp; Audit Trail (FR-10)
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
            Konfirmasi Jadwal Diskusi &amp; Log Aktivitas
          </h1>
        </div>
        <StatusBadge
          label={googleStatus?.connected ? "Auto Google Meet Aktif" : "Google Meet · Zoom · Jitsi"}
          tone={googleStatus?.connected ? "success" : "blue"}
        />
      </div>

      <GoogleCalendarConnectCard
        status={googleStatus}
        flashNotice={flashNotice}
        onDisconnected={() => {
          setFlashNotice("Koneksi Google Calendar telah diputuskan.");
          void loadGoogleStatus();
        }}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-sm font-bold text-efika-ink">Agenda Meeting Klien</h2>

          {state.meetings.length === 0 ? (
            <Card className="p-6 text-center text-sm text-efika-secondary">
              Belum ada pengajuan jadwal meeting dari klien.
            </Card>
          ) : (
            state.meetings.map((meet) => {
              const hasValidLink = isValidMeetingUrl(meet.meetUrl);
              const calUrl = buildGoogleCalendarUrl({
                title: `${meet.projectCode} — ${meet.title}`,
                scheduledAt: meet.scheduledAt,
                meetUrl: hasValidLink ? meet.meetUrl : undefined,
                details: `Klien: ${meet.clientName} (${meet.projectTitle})`,
              });

              return (
                <Card
                  key={meet.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Calendar className="h-4 w-4 text-efika-blue" strokeWidth={1.75} />
                      <span className="text-xs font-semibold text-efika-secondary">
                        {formatDateWib(meet.scheduledAt)}
                      </span>
                      <StatusBadge
                        label={
                          meet.status === "dikonfirmasi" && hasValidLink
                            ? "Terkonfirmasi · Link Aktif"
                            : "Menunggu Konfirmasi Link"
                        }
                        tone={meet.status === "dikonfirmasi" && hasValidLink ? "success" : "warning"}
                      />
                    </div>
                    <p className="text-sm font-bold text-efika-ink">{meet.title}</p>
                    <p className="text-xs text-efika-secondary">
                      {meet.projectCode} · {meet.clientName} ({meet.projectTitle})
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {meet.status === "menunggu" || !hasValidLink ? (
                      <Button
                        variant="blue"
                        size="sm"
                        onClick={() => setSelectedMeeting(meet)}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2} />
                        {googleStatus?.connected
                          ? "Konfirmasi & Buat Meet"
                          : "Konfirmasi & Pasang Link"}
                      </Button>
                    ) : (
                      <>
                        <a
                          href={meet.meetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-efika-ink px-3 text-xs font-semibold text-white hover:bg-efika-raisin"
                        >
                          <Video className="h-3.5 w-3.5 text-efika-coral" strokeWidth={1.75} />
                          {getMeetingProviderLabel(meet.meetUrl)}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        <a
                          href={calUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-efika-border bg-white px-2.5 text-xs font-medium text-efika-secondary hover:text-efika-ink"
                        >
                          + Kalender
                        </a>
                        <button
                          type="button"
                          onClick={() => setSelectedMeeting(meet)}
                          aria-label="Ubah tautan meeting"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-efika-border bg-white text-efika-secondary hover:text-efika-ink cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </Card>
              );
            })
          )}
        </div>

        <Card className="lg:col-span-5 space-y-4">
          <h2 className="text-sm font-bold text-efika-ink">Log Aktivitas Real-Time (Audit Trail)</h2>
          <div className="space-y-3">
            {state.auditLogs.length === 0 ? (
              <p className="text-xs text-efika-muted">Belum ada catatan aktivitas.</p>
            ) : (
              state.auditLogs.map((log) => (
                <div key={log.id} className="border-b border-efika-border pb-3 last:border-0 last:pb-0">
                  <p className="text-xs font-semibold text-efika-ink">
                    {log.actorName}{" "}
                    <span className="font-normal text-efika-muted">({log.entityCode})</span>
                  </p>
                  <p className="text-xs text-efika-secondary mt-0.5">{log.action}</p>
                  <p className="text-[11px] text-efika-muted mt-1">{formatDateWib(log.createdAt)}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <ConfirmMeetingModal
        meeting={selectedMeeting}
        googleConnected={Boolean(googleStatus?.connected)}
        onClose={() => setSelectedMeeting(null)}
      />
    </div>
  );
}
