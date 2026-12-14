"use client";

import { useState } from "react";
import { Globe, Lock, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoState } from "@/lib/data/demo-store";
import { canPublishPortfolio } from "@/lib/domain/business-rules";
import type { ProjectRecord } from "@/lib/domain/types";

export default function StudioPublishPage() {
  const { state, update } = useDemoState();
  const [notice, setNotice] = useState<string | null>(null);

  function handlePublish(project: ProjectRecord) {
    const check = canPublishPortfolio(project);
    if (!check.allowed) {
      setNotice(check.reason ?? "Tidak dapat dipublikasikan.");
      return;
    }
    const slug = `${project.brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${project.code.toLowerCase()}`;
    update((prev) => ({
      ...prev,
      portfolios: prev.portfolios.some((pf) => pf.sourceProjectId === project.id)
        ? prev.portfolios
        : [
            {
              id: `pf-${Date.now()}`,
              slug,
              sourceProjectId: project.id,
              title: project.title,
              clientBrand: project.brandName,
              industry: "F&B",
              serviceCategory: project.serviceCategory,
              tagLabel: `${project.serviceCategory} · F&B`,
              paletteLabel: "Palet: Editorial Studio",
              year: 2026,
              summary: project.briefFinal,
              challenge: "Kebutuhan peningkatan daya tarik visual brand di pasar modern.",
              solution: "Eksekusi desain terstruktur oleh tim studio Efika Creative.",
              deliverables: ["Logo & Guideline", "Aset Final Siap Produksi"],
              imageUrl: "/images/figma/hero-showreel-kopi-senja.png",
              accentHex: "#FF8528",
              isPublished: true,
            },
            ...prev.portfolios,
          ],
    }));
    setNotice(`Berhasil! "${project.title}" kini tayang di Katalog Portofolio Publik (/portofolio).`);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-efika-orange">
          T-08 · Publikasi Portofolio &amp; Artikel SEO (Dengan Guard NDA NFR-06)
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
          Kelola Publikasi Karya ke Website Publik
        </h1>
      </div>

      {notice && (
        <div className="rounded-2xl border border-efika-border bg-efika-linen p-4 text-sm font-medium text-efika-ink">
          {notice}
        </div>
      )}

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
                  <Button variant="orange" size="sm" disabled={!gate.allowed} onClick={() => handlePublish(prj)}>
                    <Globe className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Publikasikan ke Portofolio
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
