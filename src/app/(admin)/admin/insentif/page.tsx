"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, KpiCard } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { refreshWorkspaceState, useDemoState } from "@/lib/data/demo-store";
import { formatDeadlineCountdown, formatRupiah } from "@/lib/utils";

export default function AdminIncentivesPage() {
  const { state } = useDemoState();
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const readyTotal = state.incentives
    .filter((i) => i.status === "siap_cair")
    .reduce((sum, i) => sum + i.bonusAmount, 0);
  const pendingTotal = state.incentives
    .filter((i) => i.status === "menunggu_lunas")
    .reduce((sum, i) => sum + i.bonusAmount, 0);

  async function markPaid(incentiveId: string) {
    setSavingId(incentiveId);
    setError("");
    try {
      const res = await fetch("/api/admin/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "mark_incentive_paid",
          incentiveId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menandai insentif dicairkan.");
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
        <p className="text-xs font-semibold uppercase tracking-wider text-efika-blue">
          Transparansi Insentif Tim Desain
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
          Kalkulasi Otomatis Bonus Rupiah Desainer
        </h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <KpiCard
          label="Siap Dicairkan (Proyek Lunas 100%)"
          value={formatRupiah(readyTotal)}
          hint="Tersinkron langsung ke Portal Studio Tim Desain"
          accent="success"
        />
        <KpiCard
          label="Estimasi Menunggu Pelunasan Klien"
          value={formatRupiah(pendingTotal)}
          hint="Otomatis aktif saat Pelunasan 100% sah"
          accent="blue"
        />
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
          {error}
        </p>
      )}

      <div className="space-y-3">
        {state.incentives.length === 0 ? (
          <Card className="p-6 text-center text-sm text-efika-secondary">
            Belum ada catatan insentif desainer.
          </Card>
        ) : (
          state.incentives.map((inc) => {
            const linkedProject = state.projects.find((p) => p.code === inc.projectCode);
            const countdown = linkedProject
              ? formatDeadlineCountdown(linkedProject.deadlineAt)
              : null;
            const isOverdue = Boolean(
              linkedProject &&
                linkedProject.status !== "selesai" &&
                countdown &&
                countdown.daysLeft < 0,
            );
            return (
              <Card
                key={inc.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold tabular-nums text-efika-blue">
                      {inc.projectCode}
                    </span>
                    <StatusBadge
                      label={
                        inc.status === "dicairkan"
                          ? "Sudah Dicairkan"
                          : inc.status === "siap_cair"
                            ? "Siap Cair"
                            : "Menunggu Lunas"
                      }
                      tone={
                        inc.status === "dicairkan"
                          ? "success"
                          : inc.status === "siap_cair"
                            ? "blue"
                            : "warning"
                      }
                    />
                    {linkedProject && (
                      <StatusBadge
                        label={
                          isOverdue && countdown
                            ? `SLA: ${countdown.label}`
                            : "SLA: Tepat Waktu"
                        }
                        tone={isOverdue ? "danger" : "success"}
                        showDot={false}
                      />
                    )}
                  </div>
                  <p className="text-sm font-bold text-efika-ink">{inc.projectTitle}</p>
                  <p className="text-xs text-efika-secondary">
                    Desainer: <strong>{inc.designerName}</strong> · Nilai Proyek{" "}
                    <span className="tabular-nums">{formatRupiah(inc.projectValue)}</span> ×{" "}
                    {inc.percentage}%
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-lg font-extrabold tabular-nums text-efika-ink">
                    {formatRupiah(inc.bonusAmount)}
                  </p>
                  {inc.status === "siap_cair" && (
                    <Button
                      variant="blue"
                      size="sm"
                      disabled={savingId === inc.id}
                      onClick={() => void markPaid(inc.id)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {savingId === inc.id ? "Menyimpan..." : "Tandai Cair"}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
