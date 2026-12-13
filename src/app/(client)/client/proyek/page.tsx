"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Lock, ShieldCheck, Unlock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoState } from "@/lib/data/demo-store";
import { canDownloadMasterFile } from "@/lib/domain/business-rules";
import { getStatusBadgeProps } from "@/lib/domain/status-badges";
import { formatDateId, formatRupiah } from "@/lib/utils";
import type { ProjectStatus } from "@/lib/domain/types";
import { DEMO_CLIENT_ID } from "@/features/client-portal/constants";

const FILTERS: { value: "all" | ProjectStatus; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "berjalan", label: "Berjalan" },
  { value: "revisi", label: "Revisi" },
  { value: "selesai", label: "Selesai" },
];

export default function ClientProjectsPage() {
  const { state } = useDemoState();
  const [filter, setFilter] = useState<"all" | ProjectStatus>("all");

  const clientProjects = state.projects.filter((p) => p.clientId === DEMO_CLIENT_ID);
  const visible =
    filter === "all"
      ? clientProjects
      : clientProjects.filter((p) => p.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-efika-coral">
            C-02 · Daftar Proyek Saya
          </p>
          <h1 className="mt-1 text-2xl font-bold text-efika-ink">Proyek &amp; Riwayat Order</h1>
          <p className="mt-1 text-sm text-efika-secondary">
            Seluruh proyek aktif dan arsip serah terima final milik akun Anda.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl border border-efika-border bg-white p-1">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                filter === item.value
                  ? "bg-efika-coral text-white"
                  : "text-efika-secondary hover:text-efika-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {visible.map((project) => {
          const unlocked = canDownloadMasterFile(project).allowed;
          return (
            <Card key={project.id} className="p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-efika-coral">{project.code}</span>
                    <StatusBadge {...getStatusBadgeProps(project.status)} />
                    <StatusBadge {...getStatusBadgeProps(project.paymentStatus)} />
                    {project.ndaEnabled && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                        <ShieldCheck className="h-3 w-3" strokeWidth={1.75} />
                        NDA Aktif
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-efika-ink">{project.title}</h2>
                  <p className="text-xs text-efika-secondary">
                    {project.serviceCategory} · PIC Desainer: {project.picDesignerName ?? "Menunggu Plotting"} · Target {formatDateId(project.deadlineAt)}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs text-efika-muted">Total Nilai</p>
                  <p className="text-base font-bold text-efika-ink tabular-nums">
                    {formatRupiah(project.totalValue)}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-efika-secondary">Progres Milestone</span>
                  <span className="font-bold text-efika-ink tabular-nums">{project.progressPct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-efika-border/70">
                  <div
                    className="h-full rounded-full bg-efika-coral"
                    style={{ width: `${project.progressPct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-efika-secondary">
                  {unlocked ? (
                    <>
                      <Unlock className="h-3.5 w-3.5 text-emerald-600" strokeWidth={1.75} />
                      Master .ZIP &amp; Figma Final siap diunduh
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5 text-efika-coral" strokeWidth={1.75} />
                      Preview View-Only aktif · Master .ZIP menunggu 100% &amp; Lunas
                    </>
                  )}
                </span>

                <Link href={`/client/proyek/${project.id}`}>
                  <Button variant="outline" size="sm">
                    Buka Detail
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </Button>
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
