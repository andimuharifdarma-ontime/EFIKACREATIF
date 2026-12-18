"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, ExternalLink, Sparkles, Video } from "lucide-react";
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
  onClose: () => void;
}

export function ConfirmMeetingModal({ meeting, onClose }: ConfirmMeetingModalProps) {
  const [meetUrl, setMeetUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (meeting) {
      setMeetUrl(isValidMeetingUrl(meeting.meetUrl) ? meeting.meetUrl : "");
      setError("");
    }
  }, [meeting]);

  if (!meeting) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!meeting) return;
    if (!isValidMeetingUrl(meetUrl)) {
      setError(
        "Link belum valid. Tempel link Google Meet asli (contoh: https://meet.google.com/abc-defg-hij) atau klik Buat Ruang Video Instan.",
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
        setSubmitting(false);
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
      title="Konfirmasi & Pasang Tautan Meeting"
      subtitle={`${meeting.projectCode} · ${meeting.clientName} — ${meeting.title}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-xl border border-efika-border bg-efika-canvas p-3.5 space-y-2.5 text-xs">
          <p className="font-semibold text-efika-ink">
            Pilih salah satu cara tercepat membuat ruang video yang valid:
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href="https://meet.google.com/new"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-efika-border bg-white px-3 py-2 font-semibold text-efika-ink hover:border-efika-blue"
            >
              <Video className="h-3.5 w-3.5 text-efika-blue" />
              <span>1. Buat Room Google Meet</span>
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
              <span>2. Generate Ruang Video Instan (Langsung Aktif)</span>
            </button>
          </div>
          <p className="text-[11.5px] text-efika-secondary leading-relaxed">
            Jika memakai Google Meet, salin URL room asli (format{" "}
            <span className="font-mono text-efika-ink">meet.google.com/abc-defg-hij</span>) lalu
            tempel di bawah.
          </p>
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

        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

        <div className="flex justify-end gap-2.5 pt-1">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="blue" disabled={submitting}>
            <Check className="h-4 w-4" strokeWidth={2} />
            {submitting ? "Menyimpan..." : "Konfirmasi & Kirim ke Klien"}
          </Button>
        </div>
      </form>
    </ModalBlur>
  );
}
