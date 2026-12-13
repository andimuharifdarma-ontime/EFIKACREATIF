"use client";

import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, KpiCard } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoState } from "@/lib/data/demo-store";
import { formatRupiah } from "@/lib/utils";

export default function AdminIncentivesPage() {
  const { state, update } = useDemoState();

  const readyTotal = state.incentives
    .filter((i) => i.status === "siap_cair")
    .reduce((sum, i) => sum + i.bonusAmount, 0);
  const pendingTotal = state.incentives
    .filter((i) => i.status === "menunggu_lunas")
    .reduce((sum, i) => sum + i.bonusAmount, 0);

  function markPaid(id: string) {
    update((prev) => ({
      ...prev,
      incentives: prev.incentives.map((item) =>
        item.id === id
          ? { ...item, status: "dicairkan", paidAt: new Date().toISOString() }
          : item,
      ),
    }));
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-efika-blue">
          A-07 · Transparansi Insentif Tim Desain (ERD #5 · FR-10)
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
          Kalkulasi Otomatis Bonus Rupiah Desainer
        </h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <KpiCard
          label="Siap Dicairkan (Proyek Lunas 100%)"
          value={formatRupiah(readyTotal)}
          hint="Tersinkron langsung ke T-07 Tim Desain"
          accent="success"
        />
        <KpiCard
          label="Estimasi Menunggu Pelunasan Klien"
          value={formatRupiah(pendingTotal)}
          hint="Otomatis aktif saat Pelunasan 100% sah"
          accent="blue"
        />
      </div>

      <div className="space-y-3">
        {state.incentives.map((inc) => (
          <Card key={inc.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold tabular-nums text-efika-blue">{inc.projectCode}</span>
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
              </div>
              <p className="text-sm font-bold text-efika-ink">{inc.projectTitle}</p>
              <p className="text-xs text-efika-secondary">
                Desainer: <strong>{inc.designerName}</strong> · Nilai Proyek{" "}
                <span className="tabular-nums">{formatRupiah(inc.projectValue)}</span> × {inc.percentage}%
              </p>
            </div>
            <div className="flex items-center gap-3">
              <p className="text-lg font-extrabold tabular-nums text-efika-ink">
                {formatRupiah(inc.bonusAmount)}
              </p>
              {inc.status === "siap_cair" && (
                <Button variant="blue" size="sm" onClick={() => markPaid(inc.id)}>
                  <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Tandai Cair
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
