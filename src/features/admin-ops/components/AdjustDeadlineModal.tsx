"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Input } from "@/components/ui/Input";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { refreshWorkspaceState } from "@/lib/data/demo-store";
import type { ProjectRecord } from "@/lib/domain/types";
import { formatDateWib } from "@/lib/utils";

interface AdjustDeadlineModalProps {
  project: ProjectRecord | null;
  onClose: () => void;
  onSaved?: (msg: string) => void;
}

export function AdjustDeadlineModal({
  project,
  onClose,
  onSaved,
}: AdjustDeadlineModalProps) {
  const [deadlineDate, setDeadlineDate] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (project) {
      setDeadlineDate(project.deadlineAt.slice(0, 10));
      setReason("");
      setError("");
    }
  }, [project]);

  if (!project) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!project || !deadlineDate) {
      setError("Pilih tanggal target selesai baru terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deadlineAt: deadlineDate,
          deadlineReason: reason.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyesuaikan deadline proyek.");
        return;
      }

      await refreshWorkspaceState();
      onSaved?.(`Deadline ${project.code} berhasil disesuaikan ke ${deadlineDate}.`);
      onClose();
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalBlur
      open={Boolean(project)}
      onClose={onClose}
      badge={<StatusBadge label="Penyesuaian Jadwal Resmi" tone="blue" />}
      title={`Atur Deadline — ${project.code}`}
      subtitle={`${project.brandName} · Deadline saat ini: ${formatDateWib(project.deadlineAt)}`}
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="adjust-deadline-form" variant="blue" size="sm" disabled={submitting}>
            <CalendarClock className="h-4 w-4" strokeWidth={1.75} />
            {submitting ? "Menyimpan..." : "Simpan Deadline Baru"}
          </Button>
        </>
      }
    >
      <form id="adjust-deadline-form" onSubmit={handleSubmit} className="space-y-4">
        <FieldGroup label="Tanggal Target Selesai Baru" htmlFor="adj-dl-date" required>
          <Input
            id="adj-dl-date"
            type="date"
            value={deadlineDate}
            onChange={(e) => setDeadlineDate(e.target.value)}
            required
          />
        </FieldGroup>

        <FieldGroup label="Alasan Penyesuaian (Tercatat di Audit Trail)" htmlFor="adj-dl-reason">
          <Input
            id="adj-dl-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Contoh: Kesepakatan jadwal baru / menunggu feedback revisi klien"
          />
        </FieldGroup>

        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
      </form>
    </ModalBlur>
  );
}
