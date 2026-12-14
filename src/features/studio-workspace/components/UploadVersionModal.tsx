"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Input, Select } from "@/components/ui/Input";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  FileUploadField,
  type UploadedFileResult,
} from "@/components/ui/FileUploadField";
import { refreshWorkspaceState, useDemoState } from "@/lib/data/demo-store";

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
  const { state } = useDemoState();
  const [projectId, setProjectId] = useState(
    defaultProjectId ?? state.projects[0]?.id ?? "",
  );
  const [versionLabel, setVersionLabel] = useState("Draft v1");
  const [title, setTitle] = useState("");
  const [figmaUrl, setFigmaUrl] = useState("");
  const [driveUrl, setDriveUrl] = useState("");
  const [progressPct, setProgressPct] = useState("50");
  const [isMaster, setIsMaster] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<UploadedFileResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const activeProjectId = projectId || state.projects[0]?.id || "";

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!activeProjectId) {
      setError("Belum ada proyek aktif untuk diunggah.");
      return;
    }

    setSubmitting(true);
    setError("");
    const pct = Math.min(100, Math.max(0, Number(progressPct) || 50));

    try {
      const res = await fetch(`/api/projects/${activeProjectId}/files`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          versionLabel,
          title,
          previewFigmaUrl: figmaUrl,
          previewDriveUrl: driveUrl,
          fileUrl: uploadedFile?.url,
          fileName: uploadedFile?.fileName,
          storageKey: uploadedFile?.storageKey,
          isMaster,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan versi desain.");
        setSubmitting(false);
        return;
      }

      await fetch(`/api/projects/${activeProjectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          progressPct: pct,
          status: pct === 100 || isMaster ? "menunggu_review" : "berjalan",
        }),
      });

      await refreshWorkspaceState();
      setTitle("");
      setFigmaUrl("");
      setDriveUrl("");
      setUploadedFile(null);
      setIsMaster(false);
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
      badge={<StatusBadge label="Unggah Versi Desain" tone="orange" />}
      title="Unggah Draft atau Berkas Master"
      subtitle="Draft preview langsung tampil di Portal Klien. Jika ditandai Master File (.ZIP), akses unduh otomatis terkunci hingga pelunasan 100%."
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="upload-ver-form" variant="orange" size="sm" disabled={submitting}>
            <Upload className="h-4 w-4" strokeWidth={1.75} />
            {submitting ? "Menyimpan..." : "Simpan & Publikasikan"}
          </Button>
        </>
      }
    >
      <form id="upload-ver-form" onSubmit={handleUpload} className="space-y-4">
        <FieldGroup label="Pilih Proyek" htmlFor="uv-prj" required>
          <Select id="uv-prj" value={activeProjectId} onChange={(e) => setProjectId(e.target.value)}>
            {state.projects.length === 0 ? (
              <option value="">Belum ada proyek aktif</option>
            ) : (
              state.projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.brandName}
                </option>
              ))
            )}
          </Select>
        </FieldGroup>

        <div className="grid gap-3 sm:grid-cols-2">
          <FieldGroup label="Label Versi" htmlFor="uv-ver" required>
            <Input
              id="uv-ver"
              value={versionLabel}
              onChange={(e) => setVersionLabel(e.target.value)}
              placeholder="Draft v1 / Final Master"
              required
            />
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
          <Input
            id="uv-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Konsep logo alternatif & preview kemasan"
            required
          />
        </FieldGroup>

        <label className="flex items-center gap-2.5 text-xs font-semibold text-efika-ink cursor-pointer">
          <input
            type="checkbox"
            checked={isMaster}
            onChange={(e) => setIsMaster(e.target.checked)}
            className="h-4 w-4 accent-[#ff8528]"
          />
          Tandai sebagai Berkas Master Final (.ZIP — terkunci sebelum lunas 100%)
        </label>

        <FileUploadField
          label={isMaster ? "Unggah Arsip Master (.ZIP / PDF)" : "Unggah File Preview (PNG / JPG / PDF)"}
          category={isMaster ? "master_zip" : "design_preview"}
          projectId={activeProjectId || undefined}
          accept={isMaster ? ".zip,application/zip,application/pdf" : "image/png,image/jpeg,image/webp,application/pdf"}
          value={uploadedFile}
          onUploaded={setUploadedFile}
        />

        <FieldGroup label="Tautan Figma (Opsional)" htmlFor="uv-figma">
          <Input
            id="uv-figma"
            type="url"
            placeholder="https://www.figma.com/design/..."
            value={figmaUrl}
            onChange={(e) => setFigmaUrl(e.target.value)}
          />
        </FieldGroup>

        <FieldGroup label="Tautan Google Drive (Opsional)" htmlFor="uv-drive">
          <Input
            id="uv-drive"
            type="url"
            placeholder="https://drive.google.com/..."
            value={driveUrl}
            onChange={(e) => setDriveUrl(e.target.value)}
          />
        </FieldGroup>

        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
      </form>
    </ModalBlur>
  );
}
