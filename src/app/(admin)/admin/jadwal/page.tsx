"use client";

import { Calendar, Check, Video } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoState } from "@/lib/data/demo-store";
import { formatDateWib } from "@/lib/utils";

export default function AdminSchedulePage() {
  const { state, update } = useDemoState();

  function handleConfirmMeeting(meetingId: string) {
    update((prev) => ({
      ...prev,
      meetings: prev.meetings.map((m) =>
        m.id === meetingId ? { ...m, status: "dikonfirmasi", reminderH1Sent: true } : m,
      ),
    }));
  }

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
        <StatusBadge label="Sinkron Google Calendar (WIB)" tone="success" />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-sm font-bold text-efika-ink">Agenda Meeting Klien</h2>
          {state.meetings.map((meet) => (
            <Card key={meet.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-efika-blue" strokeWidth={1.75} />
                  <span className="text-xs font-semibold text-efika-secondary">
                    {formatDateWib(meet.scheduledAt)}
                  </span>
                  <StatusBadge
                    label={meet.status === "dikonfirmasi" ? "Terkonfirmasi · Pengingat H-1 Aktif" : "Menunggu Konfirmasi"}
                    tone={meet.status === "dikonfirmasi" ? "success" : "warning"}
                  />
                </div>
                <p className="text-sm font-bold text-efika-ink">{meet.title}</p>
                <p className="text-xs text-efika-secondary">
                  {meet.projectCode} · {meet.clientName} ({meet.projectTitle})
                </p>
              </div>
              <div className="flex items-center gap-2">
                {meet.status === "menunggu" ? (
                  <Button variant="blue" size="sm" onClick={() => handleConfirmMeeting(meet.id)}>
                    <Check className="h-3.5 w-3.5" strokeWidth={2} />
                    Konfirmasi &amp; Kirim Meet
                  </Button>
                ) : (
                  <a
                    href={meet.meetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-efika-border bg-white px-3 text-xs font-semibold text-efika-ink hover:bg-efika-canvas"
                  >
                    <Video className="h-3.5 w-3.5 text-efika-blue" strokeWidth={1.75} />
                    Google Meet
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>

        <Card className="lg:col-span-5 space-y-4">
          <h2 className="text-sm font-bold text-efika-ink">Log Aktivitas Real-Time (Audit Trail)</h2>
          <div className="space-y-3">
            {state.auditLogs.map((log) => (
              <div key={log.id} className="border-b border-efika-border pb-3 last:border-0 last:pb-0">
                <p className="text-xs font-semibold text-efika-ink">
                  {log.actorName}{" "}
                  <span className="font-normal text-efika-muted">({log.entityCode})</span>
                </p>
                <p className="text-xs text-efika-secondary mt-0.5">{log.action}</p>
                <p className="text-[11px] text-efika-muted mt-1">{formatDateWib(log.createdAt)}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
