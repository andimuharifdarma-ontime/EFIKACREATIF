"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CalendarCheck2, Link2 } from "lucide-react";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { Button } from "@/components/ui/Button";
import type { MeetingRecord } from "@/lib/domain/types";
import { refreshWorkspaceState } from "@/lib/data/demo-store";

interface ConfirmMeetingModalProps {
  meeting: MeetingRecord | null;
  googleConnected: boolean;
  onClose: () => void;
}

export function ConfirmMeetingModal({
  meeting,
  googleConnected,
  onClose,
}: ConfirmMeetingModalProps) {
  const [autoGenerating, setAutoGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (meeting) {
      setError("");
    }
  }, [meeting]);

  if (!meeting) return null;

  async function handleAutoGoogleMeet() {
    if (!meeting) return;
    setAutoGenerating(true);
    setError("");
    try {
      const res = await fetch("/api/meetings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: meeting.id,
          status: "dikonfirmasi",
          autoCreateGoogleMeet: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal membuat link Google Meet otomatis.");
        return;
      }
      await refreshWorkspaceState();
      onClose();
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setAutoGenerating(false);
    }
  }

  return (
    <ModalBlur
      open={Boolean(meeting)}
      onClose={onClose}
      title="Konfirmasi Jadwal Meeting"
      subtitle={`${meeting.projectCode} · ${meeting.clientName} — ${meeting.title}`}
    >
      <div className="space-y-4">
        {googleConnected ? (
          <div className="rounded-xl border border-efika-blue/25 bg-efika-blue-soft/60 p-4 space-y-3">
            <p className="text-xs font-bold text-efika-ink">
              Generate Link Google Meet Otomatis &amp; Undangan Email
            </p>
            <p className="text-xs text-efika-secondary leading-relaxed">
              Sistem langsung membuat link <strong>Google Meet asli</strong>, menyimpan jadwal ke
              Google Calendar Studio, serta mengirim undangan email + pengingat H-1 ke Klien dan
              PIC Desainer.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button
                type="button"
                variant="blue"
                disabled={autoGenerating}
                onClick={() => void handleAutoGoogleMeet()}
              >
                <CalendarCheck2 className="h-4 w-4" strokeWidth={1.75} />
                {autoGenerating
                  ? "Membuat Google Meet..."
                  : "Buat Link Google Meet Otomatis & Kirim Undangan"}
              </Button>
              <Button type="button" variant="outline" onClick={onClose}>
                Batal
              </Button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" strokeWidth={1.75} />
              <div className="space-y-1">
                <p className="text-xs font-bold text-amber-900">
                  Google Calendar Studio Belum Terhubung
                </p>
                <p className="text-xs text-amber-800 leading-relaxed">
                  Hubungkan akun Google Calendar studio 1 kali agar tombol konfirmasi langsung
                  membuat link <strong>Google Meet asli otomatis</strong> dan mengirim undangan
                  email ke klien.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a href="/api/integrations/google/connect">
                <Button type="button" variant="blue">
                  <Link2 className="h-4 w-4" strokeWidth={1.75} />
                  Hubungkan Google Calendar Sekarang
                </Button>
              </a>
              <Button type="button" variant="outline" onClick={onClose}>
                Tutup
              </Button>
            </div>
          </div>
        )}

        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}
      </div>
    </ModalBlur>
  );
}
