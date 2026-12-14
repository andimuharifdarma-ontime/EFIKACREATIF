"use client";

import { useRef, useState } from "react";
import { CheckCircle2, FileUp, Loader2, X } from "lucide-react";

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
  value?: UploadedFileResult | null;
  onUploaded: (result: UploadedFileResult | null) => void;
}

export function FileUploadField({
  label,
  category,
  accept = "image/png,image/jpeg,image/webp,application/pdf,.zip",
  helperText = "PNG, JPG, WEBP, PDF, atau ZIP · Maks. 25 MB",
  dealToken,
  projectId,
  value,
  onUploaded,
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;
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
      <span className="block text-[13px] font-semibold text-[#1c1c1e]">{label}</span>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={(e) => void handleFileSelect(e.target.files?.[0])}
        className="hidden"
      />

      {value ? (
        <div className="flex items-center justify-between gap-3 rounded-[10px] border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" strokeWidth={2} />
            <div className="min-w-0">
              <a
                href={value.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block truncate text-[13px] font-semibold text-[#1c1c1e] hover:underline"
              >
                {value.fileName}
              </a>
              <p className="text-[11px] text-emerald-800">
                Terunggah · {(value.sizeBytes / 1024).toFixed(0)} KB
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onUploaded(null)}
            aria-label="Hapus berkas terunggah"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#57534e] hover:bg-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="flex w-full items-center justify-center gap-2.5 rounded-[10px] border border-dashed border-[#d4c9c4] bg-[#faf8f5] px-4 py-4 text-[13px] font-medium text-[#57534e] transition-colors hover:border-[#ff4632] hover:text-[#1c1c1e] disabled:opacity-60 cursor-pointer"
        >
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
        </button>
      )}

      {error ? (
        <p className="text-[12px] font-medium text-red-600">{error}</p>
      ) : (
        <p className="text-[11.5px] text-[#8a847d]">{helperText}</p>
      )}
    </div>
  );
}
