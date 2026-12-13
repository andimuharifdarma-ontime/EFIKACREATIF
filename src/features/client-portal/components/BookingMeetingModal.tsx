"use client";

import { useState, type FormEvent } from "react";
import { CalendarCheck } from "lucide-react";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Input, Select } from "@/components/ui/Input";
import type { MeetingCategory, ProjectRecord } from "@/lib/domain/types";
import { updateDemoState } from "@/lib/data/demo-store";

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
  const [projectCode, setProjectCode] = useState(projects[0]?.code ?? "PRJ-KS-02");
  const [category, setCategory] = useState<MeetingCategory>("review_desain");
  const [title, setTitle] = useState("Review Progress & Diskusi Revisi");
  const [dateStr, setDateStr] = useState("2026-12-17");
  const [timeStr, setTimeStr] = useState("14:00");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const project = projects.find((p) => p.code === projectCode) ?? projects[0];
    if (!project) return;

    const scheduledAt = `${dateStr}T${timeStr}:00+07:00`;
    const slug = project.code.toLowerCase();
    const nowIso = new Date().toISOString();

    updateDemoState((prev) => ({
      ...prev,
      meetings: [
        {
          id: `meet-${Date.now()}`,
          projectCode: project.code,
          projectTitle: project.brandName,
          clientName: project.clientName,
          title: title.trim() || "Sesi Review Desain",
          category,
          scheduledAt,
          meetUrl: `https://meet.google.com/efk-${slug}`,
          status: "menunggu",
          reminderH1Sent: false,
        },
        ...prev.meetings,
      ],
      auditLogs: [
        {
          id: `log-${Date.now()}`,
          actorName: project.clientName,
          role: "client",
          action: `Mengajukan jadwal meeting (${dateStr} ${timeStr} WIB)`,
          entityCode: project.code,
          createdAt: nowIso,
        },
        ...prev.auditLogs,
      ],
    }));

    onClose();
  };

  return (
    <ModalBlur
      open={open}
      onClose={onClose}
      title="Ajukan Jadwal Meeting (WIB)"
      subtitle="Tersinkronisasi otomatis ke kalender Admin (A-06) dengan pengingat Google Meet H-1."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FieldGroup label="Proyek Terkait" htmlFor="meet-project">
          <Select
            id="meet-project"
            value={projectCode}
            onChange={(e) => setProjectCode(e.target.value)}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.code}>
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

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="coral">
            <CalendarCheck className="h-4 w-4" strokeWidth={1.75} />
            Kirim Jadwal Meeting
          </Button>
        </div>
      </form>
    </ModalBlur>
  );
}
