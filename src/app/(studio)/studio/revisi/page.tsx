"use client";

import { useState } from "react";
import { CheckCircle2, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { UploadVersionModal } from "@/features/studio-workspace/components/UploadVersionModal";
import { refreshWorkspaceState, useDemoState } from "@/lib/data/demo-store";
import { formatDateWib } from "@/lib/utils";

export default function StudioRevisionsPage() {
  const { state } = useDemoState();
  const [uploadProjectId, setUploadProjectId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function markResolved(revId: string) {
    setSavingId(revId);
    setError("");
    const reply =
      replyDrafts[revId]?.trim() ||
      "Perbaikan selesai diterapkan dan siap ditinjau di Portal Klien.";

    try {
      const res = await fetch("/api/revisions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: revId,
          status: "selesai",
          designerReply: reply,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan status revisi.");
        return;
      }
      await refreshWorkspaceState();
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSavingId(null);
    }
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

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
          {error}
        </p>
      )}

      <div className="space-y-3">
        {state.revisions.length === 0 ? (
          <Card className="p-6 text-center text-sm text-efika-secondary">
            Belum ada catatan revisi yang masuk dari klien.
          </Card>
        ) : (
          state.revisions.map((rev) => (
            <Card key={rev.id} className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold tabular-nums text-efika-orange">
                    {rev.projectCode}
                  </span>
                  <span className="text-xs font-semibold text-efika-ink">{rev.versionLabel}</span>
                  <span className="text-xs text-efika-muted">
                    · {rev.clientName} · {formatDateWib(rev.createdAt)}
                  </span>
                </div>
                <StatusBadge
                  label={
                    rev.status === "selesai"
                      ? "Selesai"
                      : rev.status === "dikerjakan"
                        ? "Sedang Dikerjakan"
                        : "Menunggu"
                  }
                  tone={
                    rev.status === "selesai"
                      ? "success"
                      : rev.status === "dikerjakan"
                        ? "orange"
                        : "warning"
                  }
                />
              </div>

              <p className="text-sm text-efika-ink leading-relaxed">{rev.notes}</p>
              {rev.designerReply && (
                <p className="rounded-xl bg-efika-canvas border border-efika-border px-3.5 py-2 text-xs text-efika-secondary">
                  <strong>Balasan Studio:</strong> {rev.designerReply}
                </p>
              )}

              {rev.status !== "selesai" && (
                <div className="space-y-3 pt-2 border-t border-efika-border">
                  <input
                    type="text"
                    value={replyDrafts[rev.id] ?? ""}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({ ...prev, [rev.id]: e.target.value }))
                    }
                    placeholder="Catatan balasan studio (opsional, default: Perbaikan selesai diterapkan...)"
                    className="w-full rounded-xl border border-efika-border bg-efika-canvas px-3.5 py-2 text-xs text-efika-ink placeholder:text-efika-muted focus:border-efika-orange focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="orange"
                      size="sm"
                      onClick={() => setUploadProjectId(rev.projectId)}
                    >
                      <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Unggah Versi Perbaikan
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={savingId === rev.id}
                      onClick={() => void markResolved(rev.id)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-status-success" strokeWidth={1.75} />
                      {savingId === rev.id ? "Menyimpan..." : "Tandai Revisi Selesai"}
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          ))
        )}
      </div>

      <UploadVersionModal
        open={Boolean(uploadProjectId)}
        onClose={() => setUploadProjectId(null)}
        defaultProjectId={uploadProjectId ?? undefined}
      />
    </div>
  );
}
