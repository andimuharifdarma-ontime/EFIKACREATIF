"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowUpRight, X } from "lucide-react";

export interface GalleryArtwork {
  id: string;
  title: string;
  discipline: string;
  year: string;
  image: string;
  note: string;
  deliverables: string[];
}

interface ArtworkDetailModalProps {
  artwork: GalleryArtwork | null;
  onClose: () => void;
}

export function ArtworkDetailModal({ artwork, onClose }: ArtworkDetailModalProps) {
  useEffect(() => {
    if (!artwork) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [artwork, onClose]);

  if (!artwork) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={artwork.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 sm:p-8 backdrop-blur-md"
    >
      <div className="relative w-full max-w-[1040px] max-h-[90vh] overflow-y-auto rounded-[20px] bg-[var(--pub-surface)] text-[var(--pub-ink)] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail karya"
          className="absolute top-4 right-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="h-[300px] sm:h-[480px] w-full overflow-hidden bg-[#141416]">
          <img
            src={artwork.image}
            alt={artwork.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 sm:p-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8 space-y-2">
            <p className="text-[12px] font-medium text-[var(--pub-muted)]">
              {artwork.discipline} · {artwork.year}
            </p>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--pub-ink)]">
              {artwork.title}
            </h3>
            <p className="text-[14.5px] leading-[1.6] text-[var(--pub-secondary)]">
              {artwork.note}
            </p>
            <p className="pt-1 text-[12.5px] text-[var(--pub-muted)]">
              {artwork.deliverables.join(" · ")}
            </p>
          </div>

          <div className="md:col-span-4 flex md:justify-end">
            <Link
              href={`/konsultasi?layanan=${encodeURIComponent(artwork.discipline)}`}
              className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[#ff4632] px-5 text-[13.5px] font-semibold text-white hover:bg-[#e53a27] transition-colors"
            >
              <span>Diskusi Proyek Serupa</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
