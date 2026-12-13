"use client";

import { useState } from "react";
import { CheckCircle2, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { UploadVersionModal } from "@/features/studio-workspace/components/UploadVersionModal";
import { useDemoState } from "@/lib/data/demo-store";
import { formatDateWib } from "@/lib/utils";

export default function StudioRevisionsPage() {
  const { state, update } = useDemoState();
  const [uploadProjectId, setUploadProjectId] = useState<string | null>(null);

  function markResolved(revId: string) {
    update((prev) => ({
      ...prev,
      revisions: prev.revisions.map((r) =>
        r.id === revId
          ? {
              ...r,
              status: "selesai",
              designerReply: "Perbaikan selesai diterapkan dan siap ditinjau di Portal Klien.",
            }
          : r,
      ),
    }));
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-efika-orange">
          T-05 · Pusat Revisi Langsung dari Klien (FR-09 — Tanpa Lewat Admin)
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
          Catatan Revisi Klien Terstruktur
        </h1>
      </div>

      <div className="space-y-3">
        {state.revisions.map((rev) => (
          <Card key={rev.id} className="p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold tabular-nums text-efika-orange">{rev.projectCode}</span>
                <span className="text-xs font-semibold text-efika-ink">{rev.versionLabel}</span>
                <span className="text-xs text-efika-muted">· {rev.clientName} · {formatDateWib(rev.createdAt)}</span>
              </div>
              <StatusBadge
                label={rev.status === "selesai" ? "Selesai" : rev.status === "dikerjakan" ? "Sedang Dikerjakan" : "Menunggu"}
                tone={rev.status === "selesai" ? "success" : rev.status === "dikerjakan" ? "orange" : "warning"}
              />
            </div>

            <p className="text-sm text-efika-ink leading-relaxed">{rev.notes}</p>
            {rev.designerReply && (
              <p className="rounded-xl bg-efika-canvas border border-efika-border px-3.5 py-2 text-xs text-efika-secondary">
                <strong>Balasan Studio:</strong> {rev.designerReply}
              </p>
            )}

            {rev.status !== "selesai" && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-efika-border">
                <Button variant="orange" size="sm" onClick={() => setUploadProjectId(rev.projectId)}>
                  <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Unggah Versi Perbaikan
                </Button>
                <Button variant="outline" size="sm" onClick={() => markResolved(rev.id)}>
                  <CheckCircle2 className="h-3.5 w-3.5 text-status-success" strokeWidth={1.75} />
                  Tandai Revisi Selesai
                </Button>
              </div>
            )}
          </Card>
        ))}
      </div>

      <UploadVersionModal
        open={Boolean(uploadProjectId)}
        onClose={() => setUploadProjectId(null)}
        defaultProjectId={uploadProjectId ?? undefined}
      />
    </div>
  );
}
