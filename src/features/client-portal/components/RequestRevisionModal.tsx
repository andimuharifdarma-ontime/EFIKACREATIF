"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Select, Textarea } from "@/components/ui/Input";
import {
  FileUploadField,
  type UploadedFileResult,
} from "@/components/ui/FileUploadField";
import type { ProjectRecord } from "@/lib/domain/types";
import { refreshWorkspaceState } from "@/lib/data/demo-store";

interface RequestRevisionModalProps {
  open: boolean;
  onClose: () => void;
  projects: ProjectRecord[];
  defaultProjectId?: string;
  onSubmitted?: (projectCode: string, versionLabel: string) => void;
}

export function RequestRevisionModal({
  open,
  onClose,
  projects,
  defaultProjectId,
  onSubmitted,
}: RequestRevisionModalProps) {
  const activeProjects = projects.filter((p) => p.status !== "selesai");
  const [projectId, setProjectId] = useState(
    defaultProjectId ?? activeProjects[0]?.id ?? "",
  );
  const [versionLabel, setVersionLabel] = useState("Draft v1");
  const [notes, setNotes] = useState("");
  const [attachment, setAttachment] = useState<UploadedFileResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const target = activeProjects.find((p) => p.id === projectId) ?? activeProjects[0];
    if (!target) {
      setError("Belum ada proyek aktif yang dapat diajukan revisi.");
      return;
    }
    if (notes.trim().length < 6) {
      setError("Tuliskan catatan revisi minimal 6 karakter agar desainer langsung paham.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/revisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: target.id,
          versionLabel,
          notes: notes.trim(),
          attachmentUrl: attachment?.url,
          attachmentName: attachment?.fileName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim revisi.");
        setSubmitting(false);
        return;
      }

      await refreshWorkspaceState();
      onSubmitted?.(target.code, versionLabel);
      setNotes("");
      setAttachment(null);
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
      title="Ajukan Revisi Desain"
      subtitle="Catatan Anda langsung diteruskan ke antrean Tim Desain agar riwayat versi terdokumentasi rapi."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FieldGroup label="Pilih Proyek Aktif" htmlFor="rev-project">
          <Select
            id="rev-project"
            value={projectId || activeProjects[0]?.id || ""}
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

        <FieldGroup label="Catatan Perbaikan Spesifik" htmlFor="rev-notes" required error={error}>
          <Textarea
            id="rev-notes"
            placeholder="Tuliskan bagian yang perlu disesuaikan secara spesifik..."
            rows={4}
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              if (error) setError("");
            }}
          />
        </FieldGroup>

        <FileUploadField
          label="Lampiran Referensi Revisi (Opsional)"
          category="revision_attachment"
          accept="image/png,image/jpeg,image/webp,application/pdf"
          value={attachment}
          onUploaded={setAttachment}
        />

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="coral" disabled={submitting}>
            <Send className="h-4 w-4" strokeWidth={1.75} />
            {submitting ? "Mengirim..." : "Kirim ke Tim Desain"}
          </Button>
        </div>
      </form>
    </ModalBlur>
  );
}
