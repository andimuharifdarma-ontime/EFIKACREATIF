"use client";

import { ExternalLink, Shield } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoState } from "@/lib/data/demo-store";
import { formatDateWib, formatRupiah } from "@/lib/utils";

export default function AdminProjectsPage() {
  const { state } = useDemoState();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-efika-blue">
          Manajemen Proyek &amp; Dokumentasi Delivery
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
          Pantau Progres, Tenggat &amp; Tautan Final Proyek
        </h1>
        <p className="mt-1 text-sm text-efika-secondary">
          Sesuai kesepakatan rapat, revisi desain mengalir langsung antara Klien dan Tim Desain —
          Admin fokus memantau progres, deadline, pelunasan, dan arsip link Google Drive final.
        </p>
      </div>

      <div className="space-y-3">
        {state.projects.map((prj) => (
          <Card key={prj.id} className="p-5 grid gap-4 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold tabular-nums text-efika-blue">{prj.code}</span>
                <StatusBadge
                  label={prj.paymentStatus === "paid_full" ? "Selesai & Lunas 100%" : `Progres ${prj.progressPct}%`}
                  tone={prj.paymentStatus === "paid_full" ? "success" : "blue"}
                />
                {prj.ndaEnabled && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-efika-linen px-2.5 py-0.5 text-[11px] font-semibold text-efika-ink">
                    <Shield className="h-3 w-3 text-efika-coral" strokeWidth={2} />
                    NDA
                  </span>
                )}
              </div>
              <h2 className="text-base font-bold text-efika-ink">{prj.title}</h2>
              <p className="text-xs text-efika-secondary">
                Klien: {prj.clientName} ({prj.brandName}) · PIC:{" "}
                <strong>{prj.picDesignerName ?? "Menunggu Plotting CD"}</strong>
                {prj.supportDesigners.length > 0 && (
                  <> · Tim: <strong>{prj.supportDesigners.join(", ")}</strong></>
                )}
              </p>
            </div>

            <div className="lg:col-span-3 space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-efika-muted">Deadline: {formatDateWib(prj.deadlineAt)}</span>
                <span className="tabular-nums">{prj.progressPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-efika-canvas overflow-hidden border border-efika-border">
                <div
                  className={prj.progressPct === 100 ? "h-full bg-status-success" : "h-full bg-efika-blue"}
                  style={{ width: `${prj.progressPct}%` }}
                />
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-wrap items-center lg:justify-end gap-2">
              <span className="text-sm font-bold tabular-nums text-efika-ink mr-2">
                {formatRupiah(prj.totalValue)}
              </span>
              {prj.driveFinalUrl ? (
                <a
                  href={prj.driveFinalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-efika-border bg-status-success-soft px-3 text-xs font-semibold text-status-success"
                >
                  Drive Delivery Final
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              ) : (
                <span className="text-xs text-efika-muted">Link delivery belum diunggah</span>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
