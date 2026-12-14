"use client";

import { useState } from "react";
import { Globe } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FieldGroup, Input, Select, Textarea } from "@/components/ui/Input";
import { ModalBlur } from "@/components/ui/ModalBlur";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  FileUploadField,
  type UploadedFileResult,
} from "@/components/ui/FileUploadField";
import { refreshWorkspaceState } from "@/lib/data/demo-store";

interface PublishContentModalProps {
  open: boolean;
  mode: "portfolio" | "article";
  onClose: () => void;
}

export function PublishContentModal({ open, mode, onClose }: PublishContentModalProps) {
  const [title, setTitle] = useState("");
  const [clientBrand, setClientBrand] = useState("");
  const [industry, setIndustry] = useState("F&B");
  const [category, setCategory] = useState("Visual Brand Identity");
  const [summary, setSummary] = useState("");
  const [cover, setCover] = useState<UploadedFileResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const payload =
        mode === "portfolio"
          ? {
              action: "publish_portfolio",
              title,
              clientBrand: clientBrand || title,
              industry,
              serviceCategory: category,
              summary,
              imageUrl: cover?.url,
            }
          : {
              action: "publish_article",
              title,
              category: category || "Strategi Branding",
              excerpt: summary,
              body: summary.split(/\n+/).filter((p) => p.trim().length > 0),
              imageUrl: cover?.url,
            };

      const res = await fetch("/api/studio/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || data.error || "Gagal memublikasikan konten.");
        setSubmitting(false);
        return;
      }

      await refreshWorkspaceState();
      setTitle("");
      setClientBrand("");
      setSummary("");
      setCover(null);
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
          label={mode === "portfolio" ? "Publikasi Portofolio Baru" : "Publikasi Artikel Baru"}
          tone="orange"
        />
      }
      title={mode === "portfolio" ? "Tambah Karya ke Portofolio Publik" : "Tulis Artikel Edukasi"}
      subtitle="Konten langsung tersimpan di PostgreSQL dan tampil di website publik Efika Creative."
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="pub-content-form" variant="orange" size="sm" disabled={submitting}>
            <Globe className="h-4 w-4" strokeWidth={1.75} />
            {submitting ? "Menyimpan..." : "Publikasikan Sekarang"}
          </Button>
        </>
      }
    >
      <form id="pub-content-form" onSubmit={handleSubmit} className="space-y-4">
        <FieldGroup label={mode === "portfolio" ? "Judul Karya" : "Judul Artikel"} htmlFor="pc-title" required>
          <Input
            id="pc-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              mode === "portfolio"
                ? "Contoh: Rebranding Identitas & Kemasan Kopi"
                : "Contoh: Panduan Mempersiapkan Brief Rebranding"
            }
            required
          />
        </FieldGroup>

        {mode === "portfolio" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <FieldGroup label="Nama Brand Klien" htmlFor="pc-brand" required>
              <Input
                id="pc-brand"
                value={clientBrand}
                onChange={(e) => setClientBrand(e.target.value)}
                required
              />
            </FieldGroup>
            <FieldGroup label="Sektor Industri" htmlFor="pc-ind">
              <Select id="pc-ind" value={industry} onChange={(e) => setIndustry(e.target.value)}>
                <option value="F&B">F&amp;B</option>
                <option value="Fashion & Beauty">Fashion &amp; Beauty</option>
                <option value="Pendidikan & Kesehatan">Pendidikan &amp; Kesehatan</option>
                <option value="Teknologi">Teknologi</option>
              </Select>
            </FieldGroup>
          </div>
        )}

        <FieldGroup label="Kategori" htmlFor="pc-cat">
          <Input id="pc-cat" value={category} onChange={(e) => setCategory(e.target.value)} />
        </FieldGroup>

        <FieldGroup label={mode === "portfolio" ? "Ringkasan Studi Kasus" : "Isi Artikel"} htmlFor="pc-sum" required>
          <Textarea
            id="pc-sum"
            rows={4}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            required
          />
        </FieldGroup>

        <FileUploadField
          label="Unggah Gambar Sampul (PNG / JPG / WEBP)"
          category={mode === "portfolio" ? "portfolio_cover" : "article_cover"}
          accept="image/png,image/jpeg,image/webp"
          value={cover}
          onUploaded={setCover}
        />

        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
      </form>
    </ModalBlur>
  );
}
