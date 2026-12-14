"use client";

import { useState } from "react";
import { FileText, Globe, Lock, Plus, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PublishContentModal } from "@/features/studio-workspace/components/PublishContentModal";
import { refreshWorkspaceState, useDemoState } from "@/lib/data/demo-store";
import { canPublishPortfolio } from "@/lib/domain/business-rules";
import type { ProjectRecord } from "@/lib/domain/types";

export default function StudioPublishPage() {
  const { state } = useDemoState();
  const [notice, setNotice] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<"portfolio" | "article" | null>(null);

  async function handlePublishFromProject(project: ProjectRecord) {
    const check = canPublishPortfolio(project);
    if (!check.allowed) {
      setNotice(check.reason ?? "Tidak dapat dipublikasikan.");
      return;
    }

    const res = await fetch("/api/studio/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "publish_portfolio",
        sourceProjectId: project.id,
        title: project.title,
        clientBrand: project.brandName,
        industry: "F&B",
        serviceCategory: project.serviceCategory,
        summary: project.briefFinal,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.message || data.error || "Gagal memublikasikan karya.");
      return;
    }
    await refreshWorkspaceState();
    setNotice(`"${project.title}" berhasil ditayangkan ke halaman Portofolio Publik.`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-efika-orange">
            Publikasi Konten &amp; Guard NDA
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
            Portofolio Publik &amp; Artikel Studio
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setModalMode("article")}>
            <FileText className="h-4 w-4" strokeWidth={1.75} />
            Tulis Artikel
          </Button>
          <Button variant="orange" size="sm" onClick={() => setModalMode("portfolio")}>
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            Tambah Portofolio
          </Button>
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl border border-efika-border bg-efika-linen p-4 text-sm font-medium text-efika-ink">
          {notice}
        </div>
      )}

      {state.projects.length === 0 ? (
        <EmptyState
          icon={<Globe className="h-6 w-6" />}
          title="Belum ada proyek selesai untuk dipublikasikan"
          description="Anda tetap dapat menambahkan karya portofolio atau artikel edukasi baru menggunakan tombol di kanan atas."
        />
      ) : (
        <div className="space-y-3">
          {state.projects.map((prj) => {
            const gate = canPublishPortfolio(prj);
            const alreadyPublished = state.portfolios.some((p) => p.sourceProjectId === prj.id);
            return (
              <Card key={prj.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold tabular-nums text-efika-orange">{prj.code}</span>
                    {prj.ndaEnabled ? (
                      <StatusBadge label="Guard NDA Aktif — Terkunci" tone="danger" />
                    ) : (
                      <StatusBadge label="Boleh Dipublikasikan" tone="success" />
                    )}
                  </div>
                  <p className="text-sm font-bold text-efika-ink">{prj.title}</p>
                  {!gate.allowed && (
                    <p className="text-xs text-efika-secondary flex items-center gap-1.5">
                      <ShieldAlert className="h-3.5 w-3.5 text-status-danger shrink-0" />
                      {gate.reason}
                    </p>
                  )}
                </div>

                <div>
                  {prj.ndaEnabled ? (
                    <Button variant="outline" size="sm" disabled>
                      <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Terkunci NDA
                    </Button>
                  ) : alreadyPublished ? (
                    <StatusBadge label="Sudah Tayang Publik" tone="success" />
                  ) : (
                    <Button
                      variant="orange"
                      size="sm"
                      disabled={!gate.allowed}
                      onClick={() => void handlePublishFromProject(prj)}
                    >
                      <Globe className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Publikasikan ke Portofolio
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <PublishContentModal
        open={Boolean(modalMode)}
        mode={modalMode ?? "portfolio"}
        onClose={() => setModalMode(null)}
      />
    </div>
  );
}
