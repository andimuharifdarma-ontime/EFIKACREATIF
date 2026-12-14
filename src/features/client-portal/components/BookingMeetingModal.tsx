"use client";

import { useState, type FormEvent } from "react";
import { CalendarCheck } from "lucide-react";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Input, Select } from "@/components/ui/Input";
import type { MeetingCategory, ProjectRecord } from "@/lib/domain/types";
import { refreshWorkspaceState } from "@/lib/data/demo-store";

interface BookingMeetingModalProps {
  open: boolean;
  onClose: () => void;
  projects: ProjectRecord[];
}

export function BookingMeetingModal({
  open,
  onClose,
  projects,
}: BookingMeetingModalProps) {
  const [projectId, setProjectId] = useState(projects[0]?.id ?? "");
  const [category, setCategory] = useState<MeetingCategory>("review_desain");
  const [title, setTitle] = useState("");
  const [dateStr, setDateStr] = useState(() =>
    new Date(Date.now() + 2 * 86400_000).toISOString().slice(0, 10),
  );
  const [timeStr, setTimeStr] = useState("14:00");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const project = projects.find((p) => p.id === projectId) ?? projects[0];
    if (!project) {
      setError("Belum ada proyek aktif untuk menjadwalkan meeting.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const scheduledAt = `${dateStr}T${timeStr}:00+07:00`;
      const res = await fetch("/api/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: project.id,
          category,
          title: title.trim() || "Sesi Review Desain",
          scheduledAt,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim pengajuan jadwal.");
        setSubmitting(false);
        return;
      }

      await refreshWorkspaceState();
      setTitle("");
      onClose();
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalBlur
      open={open}
      onClose={onClose}
      title="Ajukan Jadwal Meeting (WIB)"
      subtitle="Admin akan mengonfirmasi jadwal dan mengirimkan tautan Google Meet Anda."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FieldGroup label="Proyek Terkait" htmlFor="meet-project">
          <Select
            id="meet-project"
            value={projectId || projects[0]?.id || ""}
            onChange={(e) => setProjectId(e.target.value)}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code} — {p.brandName}
              </option>
            ))}
          </Select>
        </FieldGroup>

        <FieldGroup label="Agenda Sesi" htmlFor="meet-category">
          <Select
            id="meet-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as MeetingCategory)}
          >
            <option value="review_desain">Review Desain &amp; Revisi</option>
            <option value="konsultasi">Konsultasi Arah Visual</option>
            <option value="final_handover">Serah Terima Final</option>
          </Select>
        </FieldGroup>

        <FieldGroup label="Judul Pertemuan" htmlFor="meet-title" required>
          <Input
            id="meet-title"
            placeholder="Contoh: Review Progress & Diskusi Revisi"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </FieldGroup>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FieldGroup label="Tanggal" htmlFor="meet-date" required>
            <Input
              id="meet-date"
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              required
            />
          </FieldGroup>
          <FieldGroup label="Slot Jam (WIB)" htmlFor="meet-time">
            <Select
              id="meet-time"
              value={timeStr}
              onChange={(e) => setTimeStr(e.target.value)}
            >
              <option value="09:30">09:30 WIB</option>
              <option value="11:00">11:00 WIB</option>
              <option value="14:00">14:00 WIB</option>
              <option value="16:00">16:00 WIB</option>
            </Select>
          </FieldGroup>
        </div>

        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="coral" disabled={submitting}>
            <CalendarCheck className="h-4 w-4" strokeWidth={1.75} />
            {submitting ? "Mengirim..." : "Kirim Jadwal Meeting"}
          </Button>
        </div>
      </form>
    </ModalBlur>
  );
}
