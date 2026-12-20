"use client";

import { useState } from "react";
import { Clock, ExternalLink, Eye, EyeOff, Layers, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { refreshWorkspaceState } from "@/lib/data/demo-store";
import { formatRupiah } from "@/lib/utils";
import type { ServiceItem } from "@/lib/domain/types";

interface AdminServiceListProps {
  services: ServiceItem[];
  onEdit: (service: ServiceItem) => void;
  onNotice: (msg: string) => void;
}

export function AdminServiceList({
  services,
  onEdit,
  onNotice,
}: AdminServiceListProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ServiceItem | null>(null);

  async function handleToggle(svc: ServiceItem) {
    const nextActive = !(svc.isActive ?? true);
    setBusyId(svc.id);
    try {
      const res = await fetch("/api/admin/catalog", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: svc.id, isActive: nextActive }),
      });
      if (!res.ok) {
        onNotice("Gagal mengubah status layanan.");
        return;
      }
      await refreshWorkspaceState();
      onNotice(
        nextActive
          ? `Layanan "${svc.name}" kembali tayang di /layanan.`
          : `Layanan "${svc.name}" disembunyikan dari /layanan.`,
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete() {
    if (!confirmDelete) return;
    setBusyId(confirmDelete.id);
    try {
      const res = await fetch(
        `/api/admin/catalog?id=${encodeURIComponent(confirmDelete.id)}`,
        { method: "DELETE" },
      );
      if (!res.ok) {
        onNotice("Gagal menghapus layanan.");
        return;
      }
      await refreshWorkspaceState();
      onNotice(`Layanan "${confirmDelete.name}" berhasil dihapus.`);
      setConfirmDelete(null);
    } finally {
      setBusyId(null);
    }
  }

  if (services.length === 0) {
    return (
      <EmptyState
        icon={<Layers className="h-6 w-6" />}
        title="Belum ada paket layanan desain"
        description="Klik 'Tambah Layanan Desain' di kanan atas agar daftar layanan & harga tampil di halaman /layanan dan dikenal oleh Efika AI."
      />
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {services.map((svc) => {
          const active = svc.isActive ?? true;
          return (
            <Card key={svc.id} className="p-4 flex flex-col justify-between gap-3">
              <div className="flex gap-3.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={svc.imageUrl}
                  alt={svc.name}
                  className="h-24 w-28 shrink-0 rounded-xl border border-efika-border object-cover bg-efika-canvas"
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge
                      label={active ? "Tayang Publik" : "Disembunyikan"}
                      tone={active ? "success" : "neutral"}
                    />
                    <span className="text-[11px] font-semibold text-efika-coral">
                      {svc.category}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-efika-ink line-clamp-1">{svc.name}</h3>
                  <p className="text-xs font-bold text-efika-ink tabular-nums">
                    Mulai {formatRupiah(svc.basePrice)}{" "}
                    <span className="font-normal text-efika-muted inline-flex items-center gap-1">
                      · <Clock className="h-3 w-3 inline" /> {svc.durationLabel}
                    </span>
                  </p>
                  <p className="text-xs text-efika-secondary line-clamp-2">{svc.description}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-efika-border pt-3">
                <a
                  href={`/layanan#${svc.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-efika-blue hover:underline"
                >
                  Lihat di /layanan <ExternalLink className="h-3 w-3" />
                </a>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busyId === svc.id}
                    onClick={() => onEdit(svc)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busyId === svc.id}
                    onClick={() => void handleToggle(svc)}
                  >
                    {active ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {active ? "Sembunyikan" : "Tayangkan"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={busyId === svc.id}
                    onClick={() => setConfirmDelete(svc)}
                    className="text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <ModalBlur
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Konfirmasi Hapus Layanan"
        subtitle="Layanan yang dihapus akan langsung hilang dari halaman publik /layanan."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setConfirmDelete(null)}>
              Batal
            </Button>
            <Button
              variant="coral"
              size="sm"
              disabled={Boolean(busyId)}
              onClick={() => void handleDelete()}
            >
              Ya, Hapus Permanen
            </Button>
          </>
        }
      >
        <p className="text-sm text-efika-ink">
          Yakin ingin menghapus layanan <strong>{confirmDelete?.name}</strong>?
        </p>
      </ModalBlur>
    </>
  );
}
