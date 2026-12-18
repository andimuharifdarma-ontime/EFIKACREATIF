"use client";

import { useState } from "react";
import {
  BellRing,
  CalendarPlus,
  Clock,
  ExternalLink,
  History,
  Video,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoState } from "@/lib/data/demo-store";
import { getStatusBadgeProps } from "@/lib/domain/status-badges";
import { formatDateTimeWib } from "@/lib/utils";
import {
  buildGoogleCalendarUrl,
  getMeetingProviderLabel,
  isValidMeetingUrl,
} from "@/lib/meetings/meet-url";
import { BookingMeetingModal } from "@/features/client-portal/components/BookingMeetingModal";

export default function ClientSchedulePage() {
  const { state } = useDemoState();
  const [bookingOpen, setBookingOpen] = useState(false);

  const clientProjects = state.projects;
  const projectCodes = new Set(clientProjects.map((p) => p.code));
  const meetings = state.meetings.filter((m) => projectCodes.has(m.projectCode));
  const logs = state.auditLogs.filter((l) => projectCodes.has(l.entityCode));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-efika-coral">
            C-07 · Jadwal Meeting &amp; Audit Trail
          </p>
          <h1 className="mt-1 text-2xl font-bold text-efika-ink">
            Agenda Meeting Online (WIB) &amp; Aktivitas
          </h1>
          <p className="mt-1 text-sm text-efika-secondary">
            Ajukan jadwal diskusi — setelah Admin mengonfirmasi, tautan ruang video aktif otomatis muncul di sini.
          </p>
        </div>

        <Button variant="coral" onClick={() => setBookingOpen(true)}>
          <CalendarPlus className="h-4 w-4" strokeWidth={1.75} />
          Ajukan Jadwal Baru
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-base font-bold text-efika-ink">Daftar Sesi Meeting</h2>
          {meetings.length === 0 ? (
            <Card className="p-6 text-center text-sm text-efika-secondary">
              Belum ada jadwal meeting. Klik &ldquo;Ajukan Jadwal Baru&rdquo; untuk menjadwalkan review desain bersama tim Efika.
            </Card>
          ) : (
            meetings.map((meet) => {
              const hasValidLink =
                meet.status === "dikonfirmasi" && isValidMeetingUrl(meet.meetUrl);
              const calUrl = buildGoogleCalendarUrl({
                title: `${meet.projectCode} — ${meet.title}`,
                scheduledAt: meet.scheduledAt,
                meetUrl: hasValidLink ? meet.meetUrl : undefined,
                details: `Proyek: ${meet.projectTitle}`,
              });

              return (
                <Card key={meet.id} className="p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-efika-coral">
                          {meet.projectCode} · {meet.projectTitle}
                        </span>
                        <StatusBadge {...getStatusBadgeProps(meet.status)} />
                      </div>
                      <h3 className="text-base font-bold text-efika-ink">{meet.title}</h3>
                    </div>
                    {meet.reminderH1Sent && hasValidLink && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <BellRing className="h-3 w-3" strokeWidth={1.75} />
                        Pengingat H-1 Aktif
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="inline-flex items-center gap-1.5 text-xs text-efika-secondary">
                      <Clock className="h-3.5 w-3.5 text-efika-coral" strokeWidth={1.75} />
                      {formatDateTimeWib(meet.scheduledAt)}
                    </span>

                    {hasValidLink ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={calUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 items-center rounded-lg border border-efika-border bg-white px-3 text-xs font-semibold text-efika-secondary hover:text-efika-ink"
                        >
                          + Google Calendar
                        </a>
                        <a href={meet.meetUrl} target="_blank" rel="noopener noreferrer">
                          <Button variant="dark" size="sm">
                            <Video className="h-3.5 w-3.5" strokeWidth={1.75} />
                            Gabung {getMeetingProviderLabel(meet.meetUrl)}
                            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </Button>
                        </a>
                      </div>
                    ) : (
                      <span className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
                        Menunggu konfirmasi &amp; link meeting dari Admin
                      </span>
                    )}
                  </div>
                </Card>
              );
            })
          )}
        </div>

        <Card className="p-5 space-y-4 h-fit">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-efika-coral" strokeWidth={1.75} />
            <h2 className="text-base font-bold text-efika-ink">Audit Trail Proyek</h2>
          </div>
          <div className="space-y-3">
            {logs.length === 0 ? (
              <p className="text-xs text-efika-muted">Belum ada catatan aktivitas proyek.</p>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-efika-border bg-efika-canvas p-3 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-efika-coral">
                      {log.entityCode}
                    </span>
                    <span className="text-[11px] text-efika-muted">
                      {formatDateTimeWib(log.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-efika-ink">{log.actorName}</p>
                  <p className="text-xs text-efika-secondary">{log.action}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <BookingMeetingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        projects={clientProjects}
      />
    </div>
  );
}
