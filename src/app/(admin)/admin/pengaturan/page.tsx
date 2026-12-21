"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, QrCode, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldGroup, Input, Textarea } from "@/components/ui/Input";
import {
  FileUploadField,
  type UploadedFileResult,
} from "@/components/ui/FileUploadField";
import { refreshWorkspaceState, useDemoState } from "@/lib/data/demo-store";
import { PUBLIC_STUDIO_CONTACT_QUERY_KEY } from "@/lib/hooks/useStudioWaPhone";
import { appEnv } from "@/lib/env";

export default function AdminSettingsPage() {
  const { state } = useDemoState();
  const queryClient = useQueryClient();
  const [studioName, setStudioName] = useState("Efika Creative Studio");
  const [waPhone, setWaPhone] = useState<string>(appEnv.adminWaPhone);
  const [bankName, setBankName] = useState("BCA");
  const [bankAccount, setBankAccount] = useState("774-092-8810");
  const [bankHolder, setBankHolder] = useState("Efika Creative Studio");
  const [qrisUrl, setQrisUrl] = useState("");
  const [qrisUpload, setQrisUpload] = useState<UploadedFileResult | null>(null);
  const [sopTemplate, setSopTemplate] = useState(
    "Pengerjaan dimulai setelah persetujuan SOP & verifikasi DP 50%. Revisi dilakukan langsung di Portal Klien (maks 3 putaran). Berkas master (.ZIP/Figma/Drive) dibuka otomatis setelah pelunasan 100%.",
  );
  const [ndaTemplate, setNdaTemplate] = useState(
    "Seluruh materi desain, brief, dan aset brand klien dijaga kerahasiaannya dan tidak dipublikasikan apabila opsi NDA diaktifkan.",
  );
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!state.settings) return;
    setStudioName(state.settings.studioName);
    setWaPhone(state.settings.waPhone);
    setBankName(state.settings.bankName);
    setBankAccount(state.settings.bankAccount);
    setBankHolder(state.settings.bankHolder);
    setQrisUrl(state.settings.qrisUrl || "");
    setSopTemplate(state.settings.sopTemplate);
    setNdaTemplate(state.settings.ndaTemplate);
  }, [state.settings]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice(null);
    try {
      const nextQris = qrisUpload?.url || qrisUrl;
      const res = await fetch("/api/admin/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_settings",
          studioName,
          waPhone,
          bankName,
          bankAccount,
          bankHolder,
          qrisUrl: nextQris || undefined,
          sopTemplate,
          ndaTemplate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan pengaturan studio.");
        return;
      }
      await refreshWorkspaceState();
      await queryClient.invalidateQueries({ queryKey: PUBLIC_STUDIO_CONTACT_QUERY_KEY });
      setQrisUpload(null);
      setNotice("Pengaturan studio, nomor WA Admin, rekening, dan QRIS berhasil disimpan & langsung aktif di seluruh website.");
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSaving(false);
    }
  }

  const activeQrisPreview = qrisUpload?.url || qrisUrl;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-efika-blue">
          Pengaturan Studio, Rekening, QRIS &amp; Template SOP/NDA
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
          Konfigurasi Operasional Efika Creative
        </h1>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 max-w-3xl"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{notice}</span>
        </div>
      )}

      <Card className="max-w-3xl">
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldGroup label="Nama Resmi Studio" htmlFor="set-studio" required>
              <Input
                id="set-studio"
                value={studioName}
                onChange={(e) => setStudioName(e.target.value)}
                required
              />
            </FieldGroup>
            <FieldGroup label="Nomor WhatsApp Admin Resmi (62...)" htmlFor="set-wa" required>
              <Input
                id="set-wa"
                value={waPhone}
                onChange={(e) => setWaPhone(e.target.value)}
                placeholder="6281382670872"
                required
              />
            </FieldGroup>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <FieldGroup label="Nama Bank" htmlFor="set-bank-name" required>
              <Input
                id="set-bank-name"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="BCA / Mandiri / BRI"
                required
              />
            </FieldGroup>
            <FieldGroup label="Nomor Rekening" htmlFor="set-bank-acc" required>
              <Input
                id="set-bank-acc"
                value={bankAccount}
                onChange={(e) => setBankAccount(e.target.value)}
                placeholder="774-092-8810"
                required
              />
            </FieldGroup>
            <FieldGroup label="Atas Nama Rekening" htmlFor="set-bank-holder" required>
              <Input
                id="set-bank-holder"
                value={bankHolder}
                onChange={(e) => setBankHolder(e.target.value)}
                placeholder="Efika Creative Studio"
                required
              />
            </FieldGroup>
          </div>

          <div className="rounded-2xl border border-efika-border bg-efika-canvas p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-efika-ink">
              <QrCode className="h-4 w-4 text-efika-blue" />
              <span>Gambar QRIS Resmi (Otomatis Tampil Saat Klien Memilih QRIS)</span>
            </div>
            {activeQrisPreview && (
              <div className="flex items-center gap-4 rounded-xl border border-efika-border bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeQrisPreview}
                  alt="Preview QRIS Studio"
                  className="h-24 w-24 rounded-lg border border-efika-border object-contain bg-white"
                />
                <div className="text-xs text-efika-secondary space-y-1">
                  <p className="font-semibold text-efika-ink">QRIS Aktif Terpasang</p>
                  <p>Unggah file baru di bawah jika ingin mengganti gambar QRIS.</p>
                </div>
              </div>
            )}
            <FileUploadField
              label={activeQrisPreview ? "Ganti Gambar QRIS (PNG / JPG / WEBP)" : "Unggah Gambar QRIS (PNG / JPG / WEBP)"}
              category="qris"
              accept="image/png,image/jpeg,image/webp"
              helperText="Format PNG, JPG, atau WEBP (maks. 4 MB) — tersimpan di Cloudflare R2"
              value={qrisUpload}
              onUploaded={setQrisUpload}
            />
          </div>

          <FieldGroup label="Klausul Ringkas SOP Default (Tampil di Tautan Penawaran)" htmlFor="set-sop" required>
            <Textarea
              id="set-sop"
              rows={3}
              value={sopTemplate}
              onChange={(e) => setSopTemplate(e.target.value)}
              required
            />
          </FieldGroup>

          <FieldGroup label="Klausul Ringkas NDA Default" htmlFor="set-nda" required>
            <Textarea
              id="set-nda"
              rows={2}
              value={ndaTemplate}
              onChange={(e) => setNdaTemplate(e.target.value)}
              required
            />
          </FieldGroup>

          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

          <div className="flex justify-end border-t border-efika-border pt-4">
            <Button type="submit" variant="blue" size="sm" disabled={saving}>
              <Save className="h-4 w-4" strokeWidth={1.75} />
              {saving ? "Menyimpan..." : "Simpan Pengaturan Permanen"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
