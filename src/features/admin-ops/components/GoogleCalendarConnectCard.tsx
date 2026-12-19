"use client";

import { useState } from "react";
import { CalendarCheck2, Link2, Unlink } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export interface GoogleCalendarStatus {
  configured: boolean;
  connected: boolean;
  email: string | null;
  connectedAt: string | null;
  redirectUri: string;
}

interface GoogleCalendarConnectCardProps {
  status: GoogleCalendarStatus | null;
  flashNotice: string | null;
  onDisconnected: () => void;
}

export function GoogleCalendarConnectCard({
  status,
  flashNotice,
  onDisconnected,
}: GoogleCalendarConnectCardProps) {
  const [disconnecting, setDisconnecting] = useState(false);

  async function handleDisconnect() {
    setDisconnecting(true);
    try {
      const res = await fetch("/api/integrations/google/status", { method: "DELETE" });
      if (res.ok) onDisconnected();
    } finally {
      setDisconnecting(false);
    }
  }

  return (
    <Card className="p-4 sm:p-5 space-y-3 border-efika-blue/20 bg-efika-blue-soft/40">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-efika-border text-efika-blue">
            <CalendarCheck2 className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-efika-ink">
              Google Calendar API · Auto Google Meet &amp; Undangan Email
            </p>
            {status?.connected ? (
              <p className="text-xs text-emerald-700 font-medium">
                Terhubung dengan <strong>{status.email}</strong> — klik Konfirmasi langsung membuat
                link Google Meet asli + mengirim undangan email &amp; pengingat H-1 otomatis.
              </p>
            ) : status?.configured ? (
              <p className="text-xs text-efika-secondary">
                OAuth Google siap. Hubungkan 1× akun Google Studio agar pembuatan link Google Meet
                berjalan otomatis.
              </p>
            ) : (
              <p className="text-xs text-efika-secondary">
                Tambahkan <code className="font-mono text-efika-ink">GOOGLE_CLIENT_ID</code> &amp;{" "}
                <code className="font-mono text-efika-ink">GOOGLE_CLIENT_SECRET</code> di{" "}
                <code className="font-mono text-efika-ink">.env</code> dengan redirect URI{" "}
                <code className="font-mono text-efika-ink">
                  {status?.redirectUri || "http://localhost:3000/api/integrations/google/callback"}
                </code>
                .
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {status?.connected ? (
            <Button
              variant="outline"
              size="sm"
              disabled={disconnecting}
              onClick={() => void handleDisconnect()}
            >
              <Unlink className="h-3.5 w-3.5" strokeWidth={1.75} />
              {disconnecting ? "Memutus..." : "Putuskan"}
            </Button>
          ) : status?.configured ? (
            <a href="/api/integrations/google/connect">
              <Button variant="blue" size="sm">
                <Link2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                Hubungkan Google Calendar
              </Button>
            </a>
          ) : null}
        </div>
      </div>

      {flashNotice && (
        <p className="rounded-lg border border-efika-border bg-white px-3 py-2 text-xs font-medium text-efika-ink">
          {flashNotice}
        </p>
      )}
    </Card>
  );
}
