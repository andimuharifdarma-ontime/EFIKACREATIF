"use client";

import { Card, KpiCard } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoState } from "@/lib/data/demo-store";
import { formatRupiah } from "@/lib/utils";

export default function StudioIncentivesPage() {
  const { state } = useDemoState();
  const readyBonus = state.incentives
    .filter((i) => i.status === "siap_cair" || i.status === "dicairkan")
    .reduce((sum, i) => sum + i.bonusAmount, 0);
  const pendingBonus = state.incentives
    .filter((i) => i.status === "menunggu_lunas")
    .reduce((sum, i) => sum + i.bonusAmount, 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-efika-orange">
          T-07 · Transparansi Insentif Rupiah Desainer (ERD #5 · FR-10)
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
          Rincian Bonus Proyek Tim Desain
        </h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <KpiCard label="Bonus Terkonfirmasi (Proyek Lunas)" value={formatRupiah(readyBonus)} accent="success" />
        <KpiCard label="Estimasi Proyek Berjalan" value={formatRupiah(pendingBonus)} accent="orange" />
      </div>

      <div className="space-y-3">
        {state.incentives.map((inc) => (
          <Card key={inc.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-bold tabular-nums text-efika-orange">{inc.projectCode}</p>
              <p className="text-sm font-bold text-efika-ink">{inc.projectTitle}</p>
              <p className="text-xs text-efika-secondary">
                {inc.designerName} · {inc.percentage}% dari {formatRupiah(inc.projectValue)}
              </p>
            </div>
            <div className="text-right space-y-1">
              <p className="text-lg font-extrabold tabular-nums text-efika-ink">
                {formatRupiah(inc.bonusAmount)}
              </p>
              <StatusBadge
                label={inc.status === "dicairkan" ? "Dicairkan" : inc.status === "siap_cair" ? "Siap Cair" : "Menunggu Pelunasan"}
                tone={inc.status === "dicairkan" ? "success" : inc.status === "siap_cair" ? "blue" : "warning"}
              />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
