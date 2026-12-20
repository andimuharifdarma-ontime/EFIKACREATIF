"use client";

import { useRef, useState } from "react";
import { CheckCircle2, FileUp, Link2, Loader2, X } from "lucide-react";

export interface UploadedFileResult {
  id: string;
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  storageKey: string;
}

interface FileUploadFieldProps {
  label: string;
  category:
    | "brief_attachment"
    | "payment_proof"
    | "design_preview"
    | "master_zip"
    | "revision_attachment"
    | "portfolio_cover"
    | "article_cover"
    | "service_cover"
    | "qris";
  accept?: string;
  helperText?: string;
  dealToken?: string;
  projectId?: string;
  allowReferenceUrl?: boolean;
  value?: UploadedFileResult | null;
  onUploaded: (result: UploadedFileResult | null) => void;
}

export function FileUploadField({
  label,
  category,
  accept = "image/png,image/jpeg,image/webp,application/pdf,.zip",
  helperText = "PNG, JPG, WEBP, PDF, atau ZIP · Maks. 4 MB",
  dealToken,
  projectId,
  allowReferenceUrl = false,
  value,
  onUploaded,
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [mode, setMode] = useState<"file" | "link">("file");
  const [refUrl, setRefUrl] = useState("");
  const [error, setError] = useState("");

  function handleAttachReferenceUrl() {
    const trimmed = refUrl.trim();
    if (!/^https?:\/\/\S+$/i.test(trimmed)) {
      setError("Masukkan tautan valid yang diawali https:// atau http://.");
      return;
    }
    setError("");
    let fileName = "Lampiran Referensi Brief";
    try {
      const parsed = new URL(trimmed);
      const lastSegment = parsed.pathname.split("/").filter(Boolean).pop();
      fileName = lastSegment ? decodeURIComponent(lastSegment) : parsed.hostname;
    } catch {
      // keep default label
    }
    onUploaded({
      id: "external-reference",
      url: trimmed,
      fileName,
      mimeType: "text/uri-list",
      sizeBytes: 0,
      storageKey: "",
    });
    setRefUrl("");
  }

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError("Ukuran file melebihi batas 4 MB. Kompres berkas atau gunakan tautan Google Drive / Figma.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setError("");
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("category", category);
      if (dealToken) form.append("dealToken", dealToken);
      if (projectId) form.append("projectId", projectId);

      const res = await fetch("/api/uploads", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengunggah berkas.");
      } else {
        onUploaded(data as UploadedFileResult);
      }
    } catch {
      setError("Koneksi terputus saat mengunggah berkas.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="block text-[13px] font-semibold text-[var(--pub-ink,#1c1c1e)]">{label}</span>
        {allowReferenceUrl && !value && (
          <div className="inline-flex rounded-full border border-[var(--pub-border,#e5dfd8)] bg-[var(--pub-surface-soft,#faf8f5)] p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => { setMode("file"); setError(""); }}
              className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
                mode === "file"
                  ? "bg-[#ff4632] text-white"
                  : "text-[var(--pub-secondary,#57534e)] hover:text-[var(--pub-ink,#1c1c1e)]"
              }`}
            >
              Unggah File
            </button>
            <button
              type="button"
              onClick={() => { setMode("link"); setError(""); }}
              className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
                mode === "link"
                  ? "bg-[#ff4632] text-white"
                  : "text-[var(--pub-secondary,#57534e)] hover:text-[var(--pub-ink,#1c1c1e)]"
              }`}
            >
              Tautan Referensi
            </button>
          </div>
        )}
      </div>

      {value ? (
        <div className="flex items-center justify-between gap-3 rounded-[10px] border border-emerald-500/30 bg-[var(--pub-success-soft,#ecfdf3)] px-3.5 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--pub-success-ink,#15803d)]" strokeWidth={2} />
            <div className="min-w-0">
              <a
                href={value.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block truncate text-[13px] font-semibold text-[var(--pub-ink,#1c1c1e)] hover:underline"
              >
                {value.fileName}
              </a>
              <p className="text-[11px] text-[var(--pub-success-ink,#15803d)]">
                {value.sizeBytes > 0
                  ? `Terunggah · ${(value.sizeBytes / 1024).toFixed(0)} KB`
                  : "Terlampir · Tautan Referensi Brief"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onUploaded(null)}
            aria-label="Hapus berkas terunggah"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--pub-secondary,#57534e)] hover:bg-black/10 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : allowReferenceUrl && mode === "link" ? (
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="url"
            value={refUrl}
            onChange={(e) => setRefUrl(e.target.value)}
            placeholder="https://drive.google.com/... atau tautan PDF / Figma brief"
            aria-label="Tautan Referensi Brief"
            className="flex-1 rounded-[10px] border border-[var(--pub-border,#e5dfd8)] bg-[var(--pub-surface-soft,#faf8f5)] px-3.5 py-2.5 text-[13px] text-[var(--pub-ink,#1c1c1e)] placeholder:text-[var(--pub-muted,#8a847d)] focus:border-[#ff4632] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAttachReferenceUrl}
            className="inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-[var(--pub-border-strong,#d4c9c4)] bg-[var(--pub-surface,#ffffff)] px-4 py-2.5 text-[12.5px] font-semibold text-[var(--pub-ink,#1c1c1e)] hover:border-[#ff4632] cursor-pointer"
          >
            <Link2 className="h-3.5 w-3.5 text-[#ff4632]" strokeWidth={2} />
            <span>Lampirkan Tautan</span>
          </button>
        </div>
      ) : (
        <label className="flex w-full items-center justify-center gap-2.5 rounded-[10px] border border-dashed border-[var(--pub-border-strong,#d4c9c4)] bg-[var(--pub-surface-soft,#faf8f5)] px-4 py-4 text-[13px] font-medium text-[var(--pub-secondary,#57534e)] transition-colors hover:border-[#ff4632] hover:text-[var(--pub-ink,#1c1c1e)] focus-within:border-[#ff4632] cursor-pointer">
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            disabled={uploading}
            onChange={(e) => void handleFileSelect(e.target.files?.[0])}
            className="sr-only"
          />
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[#ff4632]" />
              <span>Mengunggah berkas...</span>
            </>
          ) : (
            <>
              <FileUp className="h-4 w-4 text-[#ff4632]" strokeWidth={1.9} />
              <span>Pilih file untuk diunggah</span>
            </>
          )}
        </label>
      )}

      {error ? (
        <p className="text-[12px] font-medium text-red-500">{error}</p>
      ) : (
        <p className="text-[11.5px] text-[var(--pub-muted,#8a847d)]">{helperText}</p>
      )}
    </div>
  );
}
