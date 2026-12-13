"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Input, Select } from "@/components/ui/Input";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoState } from "@/lib/data/demo-store";

interface UploadVersionModalProps {
  open: boolean;
  onClose: () => void;
  defaultProjectId?: string;
}

export function UploadVersionModal({
  open,
  onClose,
  defaultProjectId,
}: UploadVersionModalProps) {
  const { state, update } = useDemoState();
  const [projectId, setProjectId] = useState(
    defaultProjectId ?? state.projects[0]?.id ?? "prj-ks-02",
  );
  const [versionLabel, setVersionLabel] = useState("Draft v3");
  const [title, setTitle] = useState("Perbaikan Ukuran Label Gayo Highland & Final Proof");
  const [figmaUrl, setFigmaUrl] = useState(
    "https://www.figma.com/design/sgdT05T5jcxNTThXyTSOVU/EFIKA-CREATIF?view=only",
  );
  const [driveUrl, setDriveUrl] = useState(
    "https://drive.google.com/file/d/efika-draft-v3-preview/view",
  );
  const [progressPct, setProgressPct] = useState("90");

  function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    const pct = Math.min(100, Math.max(0, Number(progressPct) || 80));
    const targetProject = state.projects.find((p) => p.id === projectId);

    update((prev) => ({
      ...prev,
      projectFiles: [
        {
          id: `file-${Date.now()}`,
          projectId,
          versionLabel,
          title,
          previewFigmaUrl: figmaUrl,
          previewDriveUrl: driveUrl,
          isMaster: false,
          uploadedBy: "Raka Pratama",
          uploadedAt: new Date().toISOString(),
        },
        ...prev.projectFiles,
      ],
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              progressPct: pct,
              status: pct === 100 ? "menunggu_review" : "berjalan",
            }
          : p,
      ),
      auditLogs: [
        {
          id: `log-${Date.now()}`,
          actorName: "Raka Pratama",
          role: "designer",
          action: `Mengunggah ${versionLabel} (${title}) · progres ${pct}%`,
          entityCode: targetProject?.code ?? projectId,
          createdAt: new Date().toISOString(),
        },
        ...prev.auditLogs,
      ],
    }));
    onClose();
  }

  return (
    <ModalBlur
      open={open}
      onClose={onClose}
      badge={<StatusBadge label="Unggah Versi Preview View-Only · T-04" tone="orange" />}
      title="Unggah Tautan Draft Desain Baru"
      subtitle="Draft langsung tampil di Portal Klien (C-04) dalam Mode Tinjau Preview. Berkas master tetap aman terkunci sampai pelunasan 100%."
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="upload-ver-form" variant="orange" size="sm">
            <Upload className="h-4 w-4" strokeWidth={1.75} />
            Publikasikan ke Portal Klien
          </Button>
        </>
      }
    >
      <form id="upload-ver-form" onSubmit={handleUpload} className="space-y-4">
        <FieldGroup label="Pilih Proyek" htmlFor="uv-prj" required>
          <Select id="uv-prj" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            {state.projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code} — {p.brandName}
              </option>
            ))}
          </Select>
        </FieldGroup>

        <div className="grid gap-3 sm:grid-cols-2">
          <FieldGroup label="Label Versi" htmlFor="uv-ver" required>
            <Input id="uv-ver" value={versionLabel} onChange={(e) => setVersionLabel(e.target.value)} required />
          </FieldGroup>
          <FieldGroup label="Update Progres (%)" htmlFor="uv-pct" required>
            <Input
              id="uv-pct"
              type="number"
              min={0}
              max={100}
              value={progressPct}
              onChange={(e) => setProgressPct(e.target.value)}
              required
            />
          </FieldGroup>
        </div>

        <FieldGroup label="Ringkasan Perubahan Versi" htmlFor="uv-title" required>
          <Input id="uv-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </FieldGroup>

        <FieldGroup label="Tautan Preview Figma (View-Only)" htmlFor="uv-figma" required>
          <Input id="uv-figma" type="url" value={figmaUrl} onChange={(e) => setFigmaUrl(e.target.value)} required />
        </FieldGroup>

        <FieldGroup label="Tautan Preview Google Drive (View-Only)" htmlFor="uv-drive" required>
          <Input id="uv-drive" type="url" value={driveUrl} onChange={(e) => setDriveUrl(e.target.value)} required />
        </FieldGroup>
      </form>
    </ModalBlur>
  );
}
