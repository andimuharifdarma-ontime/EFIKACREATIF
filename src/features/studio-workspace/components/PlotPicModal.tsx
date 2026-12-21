"use client";

import { useEffect, useState } from "react";
import { Check, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Input, Select } from "@/components/ui/Input";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { refreshWorkspaceState, useDemoState } from "@/lib/data/demo-store";
import type { ProjectRecord } from "@/lib/domain/types";
import { cn, getInitials } from "@/lib/utils";

interface PlotPicModalProps {
  project: ProjectRecord | null;
  onClose: () => void;
}

export function PlotPicModal({ project, onClose }: PlotPicModalProps) {
  const { state } = useDemoState();
  const isCreativeDirector = state.me?.role === "creative_director";
  const designers = state.profiles.filter(
    (u) => (u.role === "designer" || u.role === "creative_director") && u.isActive,
  );

  const [picId, setPicId] = useState("");
  const [supportIds, setSupportIds] = useState<string[]>([]);
  const [deadlineDate, setDeadlineDate] = useState("");
  const [deadlineReason, setDeadlineReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (project) {
      const initialPic = project.picDesignerId || designers[0]?.id || "";
      setPicId(initialPic);
      setSupportIds(
        (project.supportDesignerIds ?? []).filter((id) => id !== initialPic),
      );
      setDeadlineDate(project.deadlineAt.slice(0, 10));
      setDeadlineReason("");
      setError("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.id]);

  // Defensive UI RBAC guard: modal never renders for regular designers or other roles
  if (!project || !isCreativeDirector) return null;

  const activePicId = picId || designers[0]?.id || "";
  const supportCandidates = designers.filter((d) => d.id !== activePicId);

  function toggleSupport(memberId: string) {
    setSupportIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId],
    );
  }

  function handlePicChange(nextPicId: string) {
    setPicId(nextPicId);
    setSupportIds((prev) => prev.filter((id) => id !== nextPicId));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!project || !activePicId) return;

    setSubmitting(true);
    setError("");
    try {
      const cleanSupport = supportIds.filter((id) => id !== activePicId);
      const deadlineChanged = deadlineDate && deadlineDate !== project.deadlineAt.slice(0, 10);
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          picDesignerId: activePicId,
          supportDesignerIds: cleanSupport,
          ...(deadlineChanged
            ? {
                deadlineAt: deadlineDate,
                deadlineReason: deadlineReason.trim() || undefined,
              }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan plotting tim proyek.");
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
      badge={<StatusBadge label="Khusus Creative Director" tone="orange" />}
      title={`Atur PIC & Tim Proyek — ${project.code}`}
      subtitle={`${project.brandName} · ${project.title}`}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-efika-muted">
            1 PIC Utama + {supportIds.length} anggota tim terlibat
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Batal
            </Button>
            <Button
              type="submit"
              form="plot-pic-form"
              variant="orange"
              size="sm"
              disabled={submitting || !activePicId}
            >
              <Users className="h-4 w-4" strokeWidth={1.75} />
              {submitting ? "Menyimpan..." : "Simpan Tim Proyek"}
            </Button>
          </div>
        </div>
      }
    >
      <form id="plot-pic-form" onSubmit={handleSave} className="space-y-5">
        <FieldGroup label="PIC Utama (Penanggung Jawab)" htmlFor="pic-main" required>
          <Select
            id="pic-main"
            value={activePicId}
            onChange={(e) => handlePicChange(e.target.value)}
          >
            {designers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.fullName} (
                {d.role === "creative_director" ? "Creative Director" : "Desainer"})
              </option>
            ))}
          </Select>
        </FieldGroup>

        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-bold text-efika-ink">
              Anggota Tim Terlibat (Opsional)
            </span>
            <span className="text-[11.5px] text-efika-muted">
              Pilih desainer pendukung proyek
            </span>
          </div>

          {supportCandidates.length === 0 ? (
            <p className="rounded-xl border border-efika-border bg-efika-canvas p-3 text-xs text-efika-muted">
              Belum ada akun desainer tambahan aktif. Admin dapat menambahkan akun di menu
              Kelola Akun.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {supportCandidates.map((member) => {
                const selected = supportIds.includes(member.id);
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => toggleSupport(member.id)}
                    aria-pressed={selected}
                    className={cn(
                      "flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer",
                      selected
                        ? "border-efika-orange bg-efika-orange-soft text-efika-ink"
                        : "border-efika-border bg-white text-efika-secondary hover:border-efika-orange/60",
                    )}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={cn(
                          "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10.5px] font-bold",
                          selected
                            ? "bg-efika-orange text-white"
                            : "bg-efika-linen-soft text-efika-ink",
                        )}
                      >
                        {getInitials(member.fullName)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold text-efika-ink">
                          {member.fullName}
                        </span>
                        <span className="block text-[11px] text-efika-muted">
                          {member.role === "creative_director"
                            ? "Creative Director"
                            : "Desainer"}
                        </span>
                      </span>
                    </span>

                    <span
                      className={cn(
                        "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                        selected
                          ? "border-efika-orange bg-efika-orange text-white"
                          : "border-efika-border-strong bg-white",
                      )}
                    >
                      {selected && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 border-t border-efika-border pt-4">
          <FieldGroup label="Target Tanggal Selesai (Deadline)" htmlFor="pic-deadline">
            <Input
              id="pic-deadline"
              type="date"
              value={deadlineDate}
              onChange={(e) => setDeadlineDate(e.target.value)}
            />
          </FieldGroup>
          <FieldGroup label="Alasan Penyesuaian (jika diubah)" htmlFor="pic-dl-reason">
            <Input
              id="pic-dl-reason"
              value={deadlineReason}
              onChange={(e) => setDeadlineReason(e.target.value)}
              placeholder="Opsional · mis. ikut jadwal tim"
            />
          </FieldGroup>
        </div>

        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
      </form>
    </ModalBlur>
  );
}
