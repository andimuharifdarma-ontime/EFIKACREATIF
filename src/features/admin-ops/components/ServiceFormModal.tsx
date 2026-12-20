"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Input, Select, Textarea } from "@/components/ui/Input";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  FileUploadField,
  type UploadedFileResult,
} from "@/components/ui/FileUploadField";
import { refreshWorkspaceState } from "@/lib/data/demo-store";
import type { ServiceItem } from "@/lib/domain/types";

interface ServiceFormModalProps {
  open: boolean;
  editing: ServiceItem | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const SERVICE_CATEGORIES = [
  "Branding",
  "Kemasan",
  "Graphic Design",
  "2D Animation",
] as const;

function formatRupiahDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  return new Intl.NumberFormat("id-ID").format(Number(digits));
}

export function ServiceFormModal({
  open,
  editing,
  onClose,
  onSaved,
}: ServiceFormModalProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>(SERVICE_CATEGORIES[0]);
  const [tagline, setTagline] = useState("");
  const [durationDays, setDurationDays] = useState("14–21 Hari Kerja");
  const [priceFormatted, setPriceFormatted] = useState("4.500.000");
  const [deliverablesText, setDeliverablesText] = useState(
    "Logo Utama & Variasi, Brand Guidelines PDF, Mockup Aplikasi",
  );
  const [description, setDescription] = useState("");
  const [cover, setCover] = useState<UploadedFileResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    if (editing) {
      setName(editing.name);
      setCategory(editing.category);
      setTagline(editing.tagline);
      setDurationDays(editing.durationLabel);
      setPriceFormatted(formatRupiahDigits(String(editing.basePrice)));
      setDeliverablesText(editing.deliverables.join(", "));
      setDescription(editing.description);
      setCover(null);
    } else {
      setName("");
      setCategory(SERVICE_CATEGORIES[0]);
      setTagline("");
      setDurationDays("14–21 Hari Kerja");
      setPriceFormatted("4.500.000");
      setDeliverablesText("Logo Utama & Variasi, Brand Guidelines PDF, Mockup Aplikasi");
      setDescription("");
      setCover(null);
    }
  }, [open, editing]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numericPrice = Number(priceFormatted.replace(/\D/g, ""));
    if (!numericPrice || numericPrice <= 0) {
      setError("Masukkan acuan biaya dasar yang valid (angka > 0).");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/admin/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upsert_service",
          ...(editing ? { id: editing.id } : {}),
          name,
          category,
          tagline: tagline.trim() || name.trim(),
          description,
          durationDays,
          basePrice: numericPrice,
          deliverables: deliverablesText
            .split(",")
            .map((d) => d.trim())
            .filter(Boolean),
          ...(cover ? { imageUrl: cover.url } : editing ? {} : { imageUrl: "" }),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan layanan desain.");
        setSubmitting(false);
        return;
      }

      await refreshWorkspaceState();
      onSaved(
        editing
          ? `Layanan "${name}" berhasil diperbarui.`
          : `Layanan "${name}" berhasil ditambahkan ke halaman publik /layanan.`,
      );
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
      badge={
        <StatusBadge
          label={editing ? "Edit Layanan Desain" : "Layanan Desain Baru"}
          tone="blue"
        />
      }
      title={editing ? `Edit: ${editing.name}` : "Tambah Layanan Desain Manual"}
      subtitle="Layanan langsung tayang di halaman /layanan dan otomatis dikenal oleh Efika AI Assistant."
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="admin-service-form" variant="blue" size="sm" disabled={submitting}>
            <Save className="h-4 w-4" strokeWidth={1.75} />
            {submitting ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Tambahkan Layanan"}
          </Button>
        </>
      }
    >
      <form id="admin-service-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <FieldGroup label="Nama Layanan" htmlFor="svc-name" required>
            <Input
              id="svc-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Visual Brand Identity"
              required
            />
          </FieldGroup>
          <FieldGroup label="Kategori Filter (/layanan)" htmlFor="svc-cat" required>
            <Select id="svc-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
              {SERVICE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </FieldGroup>
        </div>

        <FieldGroup label="Tagline Singkat" htmlFor="svc-tag" required>
          <Input
            id="svc-tag"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Contoh: Identitas visual menyeluruh untuk brand bertumbuh"
            required
          />
        </FieldGroup>

        <div className="grid gap-3 sm:grid-cols-2">
          <FieldGroup label="Estimasi Durasi" htmlFor="svc-dur" required>
            <Input
              id="svc-dur"
              value={durationDays}
              onChange={(e) => setDurationDays(e.target.value)}
              placeholder="14–21 Hari Kerja"
              required
            />
          </FieldGroup>
          <FieldGroup label="Acuan Biaya Dasar (Rp)" htmlFor="svc-price" required>
            <Input
              id="svc-price"
              inputMode="numeric"
              value={priceFormatted}
              onChange={(e) => setPriceFormatted(formatRupiahDigits(e.target.value))}
              placeholder="4.500.000"
              required
            />
          </FieldGroup>
        </div>

        <FieldGroup label="Ruang Lingkup / Deliverables (pisahkan koma)" htmlFor="svc-deliv">
          <Input
            id="svc-deliv"
            value={deliverablesText}
            onChange={(e) => setDeliverablesText(e.target.value)}
            placeholder="Logo Utama, Brand Guidelines, Mockup Kemasan"
          />
        </FieldGroup>

        <FieldGroup label="Deskripsi Layanan" htmlFor="svc-desc" required>
          <Textarea
            id="svc-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Jelaskan manfaat, proses singkat, dan hasil akhir layanan ini..."
            required
          />
        </FieldGroup>

        <FileUploadField
          label={editing ? "Ganti Cover Layanan (Opsional)" : "Unggah Gambar Cover Layanan (PNG / JPG / WEBP)"}
          category="service_cover"
          accept="image/png,image/jpeg,image/webp"
          value={cover}
          onUploaded={setCover}
        />

        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
      </form>
    </ModalBlur>
  );
}
