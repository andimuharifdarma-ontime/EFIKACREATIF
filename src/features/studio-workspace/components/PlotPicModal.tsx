"use client";

import { useState } from "react";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Select, Textarea } from "@/components/ui/Input";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoState } from "@/lib/data/demo-store";
import type { ProjectRecord } from "@/lib/domain/types";

interface PlotPicModalProps {
  project: ProjectRecord | null;
  onClose: () => void;
}

const DESIGNERS = ["Raka Pratama", "Dina Lestari", "Fajar Hidayat"];

export function PlotPicModal({ project, onClose }: PlotPicModalProps) {
  const { update } = useDemoState();
  const [pic, setPic] = useState(project?.picDesignerName ?? "Raka Pratama");
  const [support, setSupport] = useState(project?.supportDesigners[0] ?? "Dina Lestari");
  const [note, setNote] = useState("");

  if (!project) return null;

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!project) return;
    update((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === project.id
          ? {
              ...p,
              picDesignerName: pic,
              supportDesigners: support && support !== pic ? [support] : [],
            }
          : p,
      ),
      auditLogs: [
        {
          id: `log-${Date.now()}`,
          actorName: "Ihsan Nuruddin",
          role: "creative_director",
          action: `Menetapkan ${pic} sebagai PIC Utama${note ? ` (${note})` : ""}`,
          entityCode: project.code,
          createdAt: new Date().toISOString(),
        },
        ...prev.auditLogs,
      ],
    }));
    onClose();
  }

  return (
    <ModalBlur
      open={Boolean(project)}
      onClose={onClose}
      badge={<StatusBadge label="Wewenang Creative Director · Bang Ihsan" tone="orange" />}
      title={`Plotting PIC Desainer — ${project.code}`}
      subtitle={`${project.brandName} · ${project.title}`}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-efika-muted">Tersinkron ke Portal Klien &amp; Admin</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" form="plot-pic-form" variant="orange" size="sm">
              <Users className="h-4 w-4" strokeWidth={1.75} />
              Simpan Plotting PIC
            </Button>
          </div>
        </div>
      }
    >
      <form id="plot-pic-form" onSubmit={handleSave} className="space-y-4">
        <FieldGroup label="PIC Utama (Penanggung Jawab)" htmlFor="pic-main" required>
          <Select id="pic-main" value={pic} onChange={(e) => setPic(e.target.value)}>
            {DESIGNERS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
        </FieldGroup>

        <FieldGroup label="Anggota Pendukung (Opsional)" htmlFor="pic-support">
          <Select id="pic-support" value={support} onChange={(e) => setSupport(e.target.value)}>
            <option value="">Tidak ada pendukung</option>
            {DESIGNERS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
        </FieldGroup>

        <FieldGroup label="Arahan Khusus Creative Director" htmlFor="pic-note">
          <Textarea
            id="pic-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Contoh: Fokuskan kontras label kemasan untuk rak supermarket."
          />
        </FieldGroup>
      </form>
    </ModalBlur>
  );
}
