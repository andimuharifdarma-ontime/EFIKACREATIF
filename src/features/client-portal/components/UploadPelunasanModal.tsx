"use client";

import { useState, type FormEvent } from "react";
import { UploadCloud } from "lucide-react";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Select } from "@/components/ui/Input";
import {
  FileUploadField,
  type UploadedFileResult,
} from "@/components/ui/FileUploadField";
import { PaymentInstructionCard } from "@/components/ui/PaymentInstructionCard";
import type { PaymentMethod, ProjectRecord } from "@/lib/domain/types";
import { refreshWorkspaceState, useDemoState } from "@/lib/data/demo-store";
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
  const { state } = useDemoState();
  const [method, setMethod] = useState<PaymentMethod>("transfer");
  const [proof, setProof] = useState<UploadedFileResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!project) return null;
  const remainingAmount = Math.round(project.totalValue * 0.5);
  const bankName = state.settings?.bankName || "BCA";
  const bankHolder = state.settings?.bankHolder || "Efika Creative Studio";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!project) return;
    if (method !== "tunai_onsite" && !proof) {
      setError("Mohon unggah file bukti transfer atau resi QRIS terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: project.id,
          termType: "pelunasan",
          method,
          amount: remainingAmount,
          proofUrl: proof?.url,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim bukti pelunasan.");
        setSubmitting(false);
        return;
      }

      await refreshWorkspaceState();
      setProof(null);
      onClose();
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalBlur
      open={open}
      onClose={onClose}
      title="Upload Bukti Pelunasan 50%"
      subtitle="Setelah diverifikasi Admin, akses unduh Master File (.ZIP, Figma, Drive Final) terbuka otomatis."
      maxWidthClass="max-w-lg"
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
            <option value="transfer">
              Transfer Bank {bankName} (a.n. {bankHolder})
            </option>
            <option value="qris">QRIS {bankHolder}</option>
            <option value="tunai_onsite">Tunai On-Site di Studio</option>
          </Select>
        </FieldGroup>

        <PaymentInstructionCard
          method={method}
          amount={remainingAmount}
          settings={state.settings}
        />

        {method !== "tunai_onsite" && (
          <FileUploadField
            label="Unggah Bukti Transfer / Resi QRIS"
            category="payment_proof"
            projectId={project.id}
            accept="image/png,image/jpeg,image/webp,application/pdf"
            helperText="Format PNG, JPG, WEBP, atau PDF (maks. 4 MB)"
            value={proof}
            onUploaded={setProof}
          />
        )}

        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="coral" disabled={submitting}>
            <UploadCloud className="h-4 w-4" strokeWidth={1.75} />
            {submitting ? "Mengirim..." : "Kirim Bukti Pelunasan"}
          </Button>
        </div>
      </form>
    </ModalBlur>
  );
}
