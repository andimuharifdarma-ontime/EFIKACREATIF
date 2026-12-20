"use client";

import { useEffect, useState } from "react";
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

const PORTFOLIO_CATEGORIES = [
  "Visual Brand Identity",
  "Graphic Design & Kemasan",
  "2D Animation & Motion",
] as const;

export function PublishContentModal({ open, mode, onClose }: PublishContentModalProps) {
  const [title, setTitle] = useState("");
  const [clientBrand, setClientBrand] = useState("");
  const [industry, setIndustry] = useState("F&B");
  const [serviceCategory, setServiceCategory] = useState<string>(PORTFOLIO_CATEGORIES[0]);
  const [articleCategory, setArticleCategory] = useState("Strategi Branding");
  const [deliverablesText, setDeliverablesText] = useState("Brand Guidelines, Logo System, Kemasan");
  const [excerpt, setExcerpt] = useState("");
  const [summary, setSummary] = useState("");
  const [cover, setCover] = useState<UploadedFileResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) setError("");
  }, [open, mode]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const paragraphs = summary
        .split(/\n+/)
        .map((p) => p.trim())
        .filter((p) => p.length >= 5);

      const payload =
        mode === "portfolio"
          ? {
              action: "publish_portfolio",
              title,
              clientBrand: clientBrand || title,
              industry,
              serviceCategory,
              summary,
              deliverables: deliverablesText
                .split(",")
                .map((d) => d.trim())
                .filter(Boolean),
              imageUrl: cover?.url,
            }
          : {
              action: "publish_article",
              title,
              category: articleCategory.trim() || "Strategi Branding",
              excerpt: (excerpt.trim() || paragraphs[0] || summary).slice(0, 260),
              body: paragraphs.length > 0 ? paragraphs : [summary.trim()],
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
      setExcerpt("");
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
      title={mode === "portfolio" ? "Tambah Karya ke Portofolio Publik" : "Tulis Artikel Jurnal Baru"}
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
                ? "Contoh: Rebranding Identitas & Kemasan Kopi Senja"
                : "Contoh: Panduan Mempersiapkan Brief Rebranding"
            }
            required
          />
        </FieldGroup>

        {mode === "portfolio" ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <FieldGroup label="Nama Brand Klien" htmlFor="pc-brand" required>
                <Input
                  id="pc-brand"
                  value={clientBrand}
                  onChange={(e) => setClientBrand(e.target.value)}
                  placeholder="Contoh: Kopi Senja Bandung"
                  required
                />
              </FieldGroup>
              <FieldGroup label="Sektor Industri" htmlFor="pc-ind">
                <Select id="pc-ind" value={industry} onChange={(e) => setIndustry(e.target.value)}>
                  <option value="F&B">F&amp;B</option>
                  <option value="Fashion & Beauty">Fashion &amp; Beauty</option>
                  <option value="Pendidikan & Kesehatan">Pendidikan &amp; Kesehatan</option>
                  <option value="Teknologi">Teknologi</option>
                  <option value="Lainnya">Lainnya</option>
                </Select>
              </FieldGroup>
            </div>

            <FieldGroup label="Kategori Layanan (Filter Portofolio)" htmlFor="pc-srv-cat">
              <Select
                id="pc-srv-cat"
                value={serviceCategory}
                onChange={(e) => setServiceCategory(e.target.value)}
              >
                {PORTFOLIO_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Select>
            </FieldGroup>

            <FieldGroup label="Deliverables (pisahkan dengan koma)" htmlFor="pc-deliv">
              <Input
                id="pc-deliv"
                value={deliverablesText}
                onChange={(e) => setDeliverablesText(e.target.value)}
                placeholder="Logo System, Brand Guidelines, Kemasan Cup"
              />
            </FieldGroup>
          </>
        ) : (
          <>
            <FieldGroup label="Kategori Artikel" htmlFor="pc-art-cat" required>
              <Input
                id="pc-art-cat"
                value={articleCategory}
                onChange={(e) => setArticleCategory(e.target.value)}
                placeholder="Strategi Branding / Desain Kemasan / Motion"
                required
              />
            </FieldGroup>
            <FieldGroup label="Ringkasan Singkat (Tampil di Daftar Artikel)" htmlFor="pc-excerpt" required>
              <Input
                id="pc-excerpt"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Ringkasan 1-2 kalimat tentang isi artikel..."
                required
              />
            </FieldGroup>
          </>
        )}

        <FieldGroup
          label={
            mode === "portfolio"
              ? "Ringkasan Studi Kasus"
              : "Isi Artikel (tekan Enter untuk paragraf baru)"
          }
          htmlFor="pc-sum"
          required
        >
          <Textarea
            id="pc-sum"
            rows={4}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder={
              mode === "portfolio"
                ? "Ceritakan latar belakang brand, tantangan desain, dan hasil akhirnya..."
                : "Tulis isi artikel lengkap di sini..."
            }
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
