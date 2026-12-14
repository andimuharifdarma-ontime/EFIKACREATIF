"use client";

import { useState } from "react";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Select } from "@/components/ui/Input";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { refreshWorkspaceState, useDemoState } from "@/lib/data/demo-store";
import type { ProjectRecord } from "@/lib/domain/types";

interface PlotPicModalProps {
  project: ProjectRecord | null;
  onClose: () => void;
}

export function PlotPicModal({ project, onClose }: PlotPicModalProps) {
  const { state } = useDemoState();
  const designers = state.profiles.filter(
    (u) => u.role === "designer" || u.role === "creative_director",
  );
  const [picId, setPicId] = useState(designers[0]?.id ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!project) return null;
  const activePicId = picId || designers[0]?.id || "";

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!project || !activePicId) return;

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ picDesignerId: activePicId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan plotting PIC.");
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
      open={Boolean(project)}
      onClose={onClose}
      badge={<StatusBadge label="Wewenang Creative Director" tone="orange" />}
      title={`Plotting PIC Desainer — ${project.code}`}
      subtitle={`${project.brandName} · ${project.title}`}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-efika-muted">Tersinkron ke Portal Klien &amp; Admin</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" form="plot-pic-form" variant="orange" size="sm" disabled={submitting}>
              <Users className="h-4 w-4" strokeWidth={1.75} />
              {submitting ? "Menyimpan..." : "Simpan Plotting PIC"}
            </Button>
          </div>
        </div>
      }
    >
      <form id="plot-pic-form" onSubmit={handleSave} className="space-y-4">
        <FieldGroup label="PIC Utama (Penanggung Jawab)" htmlFor="pic-main" required>
          <Select id="pic-main" value={activePicId} onChange={(e) => setPicId(e.target.value)}>
            {designers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.fullName} ({d.role === "creative_director" ? "Creative Director" : "Desainer"})
              </option>
            ))}
          </Select>
        </FieldGroup>
        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
      </form>
    </ModalBlur>
  );
}
