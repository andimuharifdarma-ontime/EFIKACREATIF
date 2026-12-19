"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CalendarCheck2, Check, ChevronDown, ExternalLink, Sparkles, Video } from "lucide-react";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Input } from "@/components/ui/Input";
import type { MeetingRecord } from "@/lib/domain/types";
import { refreshWorkspaceState } from "@/lib/data/demo-store";
import {
  buildInstantVideoRoomUrl,
  isValidMeetingUrl,
} from "@/lib/meetings/meet-url";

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
  const [meetUrl, setMeetUrl] = useState("");
  const [showManual, setShowManual] = useState(!googleConnected);
  const [submitting, setSubmitting] = useState(false);
  const [autoGenerating, setAutoGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (meeting) {
      setMeetUrl(isValidMeetingUrl(meeting.meetUrl) ? meeting.meetUrl : "");
      setShowManual(!googleConnected);
      setError("");
    }
  }, [meeting, googleConnected]);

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

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!meeting) return;
    if (!isValidMeetingUrl(meetUrl)) {
      setError(
        "Link belum valid. Tempel link Google Meet asli (contoh: https://meet.google.com/abc-defg-hij) atau klik Ruang Video Instan.",
      );
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/meetings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: meeting.id,
          status: "dikonfirmasi",
          meetUrl: meetUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan tautan meeting.");
        return;
      }

      await refreshWorkspaceState();
      onClose();
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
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
        {googleConnected && (
          <div className="rounded-xl border border-efika-blue/25 bg-efika-blue-soft/60 p-4 space-y-3">
            <p className="text-xs font-bold text-efika-ink">
              Otomatis via Google Calendar &amp; Google Meet
            </p>
            <p className="text-xs text-efika-secondary leading-relaxed">
              Sistem langsung membuat link <strong>Google Meet asli</strong>, menyimpan ke
              Kalender Studio, dan mengirim undangan email + pengingat H-1 ke Klien &amp; PIC
              Desainer.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button
                type="button"
                variant="blue"
                disabled={autoGenerating || submitting}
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
        )}

        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}

        {googleConnected && (
          <button
            type="button"
            onClick={() => setShowManual((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-efika-muted hover:text-efika-ink transition-colors cursor-pointer"
          >
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-150 ${
                showManual ? "rotate-180" : ""
              }`}
            />
            <span>Opsi manual (Zoom / tempel tautan sendiri)</span>
          </button>
        )}

        {showManual && (
          <form onSubmit={handleSubmit} className="space-y-4 pt-1 border-t border-efika-border">
            <div className="rounded-xl border border-efika-border bg-efika-canvas p-3.5 space-y-2.5 text-xs mt-2">
              <p className="font-semibold text-efika-ink">Pilih cara membuat ruang video:</p>
              <div className="flex flex-wrap gap-2">
                <a
                  href="https://meet.google.com/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-efika-border bg-white px-3 py-2 font-semibold text-efika-ink hover:border-efika-blue"
                >
                  <Video className="h-3.5 w-3.5 text-efika-blue" />
                  <span>Buat Manual di Google Meet</span>
                  <ExternalLink className="h-3 w-3 text-efika-muted" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMeetUrl(buildInstantVideoRoomUrl(meeting.projectCode, meeting.id));
                    setError("");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-efika-coral/30 bg-efika-coral-soft px-3 py-2 font-semibold text-efika-coral hover:bg-efika-coral hover:text-white transition-colors cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Ruang Video Instan (Jitsi)</span>
                </button>
              </div>
            </div>

            <FieldGroup label="Tautan Ruang Video (HTTPS)" htmlFor="admin-meet-url" required>
              <Input
                id="admin-meet-url"
                type="url"
                placeholder="https://meet.google.com/abc-defg-hij"
                value={meetUrl}
                onChange={(e) => setMeetUrl(e.target.value)}
                required
              />
            </FieldGroup>

            <div className="flex justify-end gap-2.5 pt-1">
              {!googleConnected && (
                <Button type="button" variant="outline" onClick={onClose}>
                  Batal
                </Button>
              )}
              <Button type="submit" variant="dark" disabled={submitting || autoGenerating}>
                <Check className="h-4 w-4" strokeWidth={2} />
                {submitting ? "Menyimpan..." : "Simpan Tautan Manual"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </ModalBlur>
  );
}
