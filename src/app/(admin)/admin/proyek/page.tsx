"use client";

import { useState } from "react";
import { AlertTriangle, CalendarClock, CheckCircle2, ExternalLink, MessageCircle, Shield } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AdjustDeadlineModal } from "@/features/admin-ops/components/AdjustDeadlineModal";
import { useDemoState } from "@/lib/data/demo-store";
import type { ProjectRecord } from "@/lib/domain/types";
import {
  buildWhatsAppUrl,
  formatDateWib,
  formatDeadlineCountdown,
  formatRupiah,
} from "@/lib/utils";

export default function AdminProjectsPage() {
  const { state } = useDemoState();
  const [editingDeadline, setEditingDeadline] = useState<ProjectRecord | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const overdueProjects = state.projects.filter(
    (p) => p.status !== "selesai" && formatDeadlineCountdown(p.deadlineAt).daysLeft < 0,
  );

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
          Admin fokus memantau progres, penyesuaian deadline resmi, pelunasan, dan arsip link
          Google Drive final.
        </p>
      </div>

      {overdueProjects.length > 0 && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
            <div>
              <p className="font-bold">
                {overdueProjects.length} proyek aktif melewati deadline!
              </p>
              <p className="text-xs text-red-800">
                Segera koordinasikan dengan Creative Director (tambah desainer backup) atau
                konfirmasi penjadwalan ulang dengan klien, lalu perbarui tanggal deadline.
              </p>
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{notice}</span>
        </div>
      )}

      <div className="space-y-3">
        {state.projects.map((prj) => {
          const countdown = formatDeadlineCountdown(prj.deadlineAt);
          const isOverdue = prj.status !== "selesai" && countdown.daysLeft < 0;
          const clientProfile = state.profiles.find((u) => u.id === prj.clientId);
          const waOverdueUrl = buildWhatsAppUrl(
            `Halo ${prj.clientName}, kami dari Admin Efika Creative ingin mengonfirmasi pembaruan jadwal pengerjaan proyek ${prj.code} (${prj.brandName}).`,
            clientProfile?.phoneWa,
          );

          return (
            <Card key={prj.id} className="p-5 grid gap-4 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold tabular-nums text-efika-blue">{prj.code}</span>
                  <StatusBadge
                    label={
                      prj.paymentStatus === "paid_full"
                        ? "Selesai & Lunas 100%"
                        : `Progres ${prj.progressPct}%`
                    }
                    tone={prj.paymentStatus === "paid_full" ? "success" : "blue"}
                  />
                  {prj.status !== "selesai" && (
                    <StatusBadge
                      label={countdown.label}
                      tone={isOverdue ? "danger" : countdown.isUrgent ? "warning" : "neutral"}
                    />
                  )}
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
                  <span className={isOverdue ? "text-red-600" : "text-efika-muted"}>
                    Deadline: {formatDateWib(prj.deadlineAt)}
                  </span>
                  <span className="tabular-nums">{prj.progressPct}%</span>
                </div>
                <div className="h-2 rounded-full bg-efika-canvas overflow-hidden border border-efika-border">
                  <div
                    className={
                      prj.progressPct === 100
                        ? "h-full bg-status-success"
                        : isOverdue
                          ? "h-full bg-red-500"
                          : "h-full bg-efika-blue"
                    }
                    style={{ width: `${prj.progressPct}%` }}
                  />
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-wrap items-center lg:justify-end gap-2">
                <span className="text-sm font-bold tabular-nums text-efika-ink mr-1">
                  {formatRupiah(prj.totalValue)}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingDeadline(prj)}
                >
                  <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Atur Deadline
                </Button>
                {isOverdue && (
                  <a
                    href={waOverdueUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Info Klien
                  </a>
                )}
                {prj.driveFinalUrl && (
                  <a
                    href={prj.driveFinalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-efika-border bg-status-success-soft px-3 text-xs font-semibold text-status-success"
                  >
                    Drive Final
                    <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </a>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <AdjustDeadlineModal
        project={editingDeadline}
        onClose={() => setEditingDeadline(null)}
        onSaved={setNotice}
      />
    </div>
  );
}
