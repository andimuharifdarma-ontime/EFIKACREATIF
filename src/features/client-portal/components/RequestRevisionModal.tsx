"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Select, Textarea } from "@/components/ui/Input";
import type { ProjectRecord } from "@/lib/domain/types";
import { updateDemoState } from "@/lib/data/demo-store";

interface RequestRevisionModalProps {
  open: boolean;
  onClose: () => void;
  projects: ProjectRecord[];
  defaultProjectId?: string;
}

export function RequestRevisionModal({
  open,
  onClose,
  projects,
  defaultProjectId,
}: RequestRevisionModalProps) {
  const activeProjects = projects.filter((p) => p.status !== "selesai");
  const [projectId, setProjectId] = useState(
    defaultProjectId ?? activeProjects[0]?.id ?? "",
  );
  const [versionLabel, setVersionLabel] = useState("Draft v2");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const target = activeProjects.find((p) => p.id === projectId) ?? activeProjects[0];
    if (!target) {
      setError("Belum ada proyek aktif yang dapat diajukan revisi.");
      return;
    }
    if (notes.trim().length < 10) {
      setError("Tuliskan catatan revisi minimal 10 karakter agar desainer langsung paham.");
      return;
    }

    const nowIso = new Date().toISOString();
    updateDemoState((prev) => ({
      ...prev,
      revisions: [
        {
          id: `rev-${Date.now()}`,
          projectId: target.id,
          projectCode: target.code,
          projectTitle: target.title,
          versionLabel,
          clientName: target.clientName,
          notes: notes.trim(),
          status: "menunggu",
          createdAt: nowIso,
        },
        ...prev.revisions,
      ],
      projects: prev.projects.map((p) =>
        p.id === target.id ? { ...p, status: "revisi" } : p,
      ),
      auditLogs: [
        {
          id: `log-${Date.now()}`,
          actorName: target.clientName,
          role: "client",
          action: `Mengajukan revisi langsung ke Tim Desain (${versionLabel})`,
          entityCode: target.code,
          createdAt: nowIso,
        },
        ...prev.auditLogs,
      ],
    }));

    setNotes("");
    setError("");
    onClose();
  };

  return (
    <ModalBlur
      open={open}
      onClose={onClose}
      title="Ajukan Revisi Desain"
      subtitle="Catatan Anda langsung masuk ke antrean Tim Desain (Portal Studio T-05) tanpa perantara Admin."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FieldGroup label="Pilih Proyek Aktif" htmlFor="rev-project">
          <Select
            id="rev-project"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
          >
            {activeProjects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.code} — {project.brandName} ({project.progressPct}%)
              </option>
            ))}
          </Select>
        </FieldGroup>

        <FieldGroup label="Versi Draft yang Ditinjau" htmlFor="rev-version">
          <Select
            id="rev-version"
            value={versionLabel}
            onChange={(e) => setVersionLabel(e.target.value)}
          >
            <option value="Draft v1">Draft v1</option>
            <option value="Draft v2">Draft v2</option>
            <option value="Draft v3">Draft v3</option>
            <option value="Final Preview">Final Preview</option>
          </Select>
        </FieldGroup>

        <FieldGroup
          label="Catatan Perbaikan Spesifik"
          htmlFor="rev-notes"
          required
          error={error}
        >
          <Textarea
            id="rev-notes"
            placeholder="Contoh: Mohon perbesar ukuran teks varian roast level 15% dan gunakan warna kontras lebih hangat pada label depan..."
            rows={4}
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              if (error) setError("");
            }}
          />
        </FieldGroup>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="coral">
            <Send className="h-4 w-4" strokeWidth={1.75} />
            Kirim ke Tim Desain
          </Button>
        </div>
      </form>
    </ModalBlur>
  );
}
