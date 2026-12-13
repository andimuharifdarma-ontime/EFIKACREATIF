"use client";

import { useState, type FormEvent } from "react";
import { UploadCloud } from "lucide-react";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Input, Select } from "@/components/ui/Input";
import type { PaymentMethod, ProjectRecord } from "@/lib/domain/types";
import { updateDemoState } from "@/lib/data/demo-store";
import { formatRupiah } from "@/lib/utils";

interface UploadPelunasanModalProps {
  open: boolean;
  onClose: () => void;
  project: ProjectRecord | null;
}

export function UploadPelunasanModal({
  open,
  onClose,
  project,
}: UploadPelunasanModalProps) {
  const [method, setMethod] = useState<PaymentMethod>("transfer");
  const [proofName, setProofName] = useState("bukti-pelunasan-50persen.jpg");

  if (!project) return null;
  const remainingAmount = Math.round(project.totalValue * 0.5);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nowIso = new Date().toISOString();
    const code = `PAY-2026-${Math.floor(100 + Math.random() * 899)}`;

    updateDemoState((prev) => ({
      ...prev,
      payments: [
        {
          id: `pay-${Date.now()}`,
          code,
          projectCode: project.code,
          quotationCode: project.quotationCode,
          clientName: project.clientName,
          brandName: project.brandName,
          clientEmail: "andi@kopisenja.id",
          termType: "pelunasan",
          method,
          source: "client_portal",
          amount: remainingAmount,
          status: "pending",
          proofFileName: proofName.trim() || "bukti-pelunasan.jpg",
          createdAt: nowIso,
        },
        ...prev.payments,
      ],
      projects: prev.projects.map((p) =>
        p.id === project.id ? { ...p, paymentStatus: "full_submitted" } : p,
      ),
      auditLogs: [
        {
          id: `log-${Date.now()}`,
          actorName: project.clientName,
          role: "client",
          action: `Mengunggah bukti Pelunasan 50% (${formatRupiah(remainingAmount)})`,
          entityCode: project.code,
          createdAt: nowIso,
        },
        ...prev.auditLogs,
      ],
    }));

    onClose();
  };

  return (
    <ModalBlur
      open={open}
      onClose={onClose}
      title="Upload Bukti Pelunasan 50%"
      subtitle="Setelah diverifikasi Admin (A-05), Master File (.ZIP, Figma, Drive Final) terbuka otomatis tanpa membuat akun baru."
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-xl border border-efika-border bg-efika-canvas p-3.5 text-sm">
          <p className="text-xs text-efika-muted">Proyek &amp; Nominal Pelunasan</p>
          <p className="mt-0.5 font-semibold text-efika-ink">
            {project.code} — {project.brandName}
          </p>
          <p className="mt-1 text-lg font-bold text-efika-coral tabular-nums">
            {formatRupiah(remainingAmount)}
          </p>
        </div>

        <FieldGroup label="Metode Pembayaran" htmlFor="pay-method">
          <Select
            id="pay-method"
            value={method}
            onChange={(e) => setMethod(e.target.value as PaymentMethod)}
          >
            <option value="transfer">Transfer Bank BCA (8012-9910-44 a.n. Efika Creative)</option>
            <option value="qris">QRIS Efika Creative</option>
            <option value="tunai_onsite">Tunai On-Site di Studio</option>
          </Select>
        </FieldGroup>

        <FieldGroup
          label="Nama File Bukti Transfer / Resi"
          htmlFor="pay-proof"
          hint="Pada mode produksi tersimpan terenkripsi di Supabase Private Storage."
          required
        >
          <Input
            id="pay-proof"
            value={proofName}
            onChange={(e) => setProofName(e.target.value)}
            required
          />
        </FieldGroup>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="coral">
            <UploadCloud className="h-4 w-4" strokeWidth={1.75} />
            Kirim Bukti Pelunasan
          </Button>
        </div>
      </form>
    </ModalBlur>
  );
}
