"use client";

import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoState } from "@/lib/data/demo-store";
import { formatRupiah } from "@/lib/utils";

export default function AdminClientsPage() {
  const { state } = useDemoState();
  const clients = state.profiles.filter((p) => p.role === "client");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-efika-blue">
          A-03 · Database &amp; Riwayat Klien
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
          Manajemen Klien Efika Creative
        </h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {clients.map((client) => {
          const clientProjects = state.projects.filter((p) => p.clientId === client.id);
          const totalSpend = clientProjects.reduce((sum, p) => sum + p.totalValue, 0);
          return (
            <Card key={client.id} className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar name={client.fullName} tone="blue" size="lg" />
                  <div>
                    <h2 className="text-base font-bold text-efika-ink">{client.fullName}</h2>
                    <p className="text-xs text-efika-secondary">
                      {client.companyName} · {client.email}
                    </p>
                    <p className="text-xs text-efika-muted">{client.phoneWa}</p>
                  </div>
                </div>
                <StatusBadge
                  label={client.mustChangePassword ? "Wajib Ganti PW" : "Aktif"}
                  tone={client.mustChangePassword ? "warning" : "success"}
                />
              </div>

              <div className="rounded-xl border border-efika-border bg-efika-canvas p-3.5 flex items-center justify-between text-xs">
                <span className="text-efika-secondary">Total Nilai Proyek</span>
                <span className="font-bold tabular-nums text-efika-ink">
                  {formatRupiah(totalSpend)} ({clientProjects.length} proyek)
                </span>
              </div>

              <div className="space-y-2">
                {clientProjects.map((prj) => (
                  <div
                    key={prj.id}
                    className="flex items-center justify-between gap-2 text-xs border-t border-efika-border pt-2"
                  >
                    <span className="font-medium text-efika-ink truncate">
                      {prj.code} · {prj.brandName} ({prj.progressPct}%)
                    </span>
                    <StatusBadge
                      label={prj.paymentStatus === "paid_full" ? "Lunas 100%" : "DP 50%"}
                      tone={prj.paymentStatus === "paid_full" ? "success" : "blue"}
                    />
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
