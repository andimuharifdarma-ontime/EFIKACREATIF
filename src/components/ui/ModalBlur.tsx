"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalBlurProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
}

export function ModalBlur({
  open,
  onClose,
  title,
  subtitle,
  badge,
  children,
  footer,
  maxWidthClass = "max-w-[560px]",
}: ModalBlurProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1C1C1E]/46 backdrop-blur-[14px] animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-blur-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          "w-full rounded-[20px] border border-efika-border bg-white shadow-[0_24px_56px_-8px_rgba(18,18,22,0.24)] overflow-hidden max-h-[90vh] flex flex-col",
          maxWidthClass,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-efika-border px-6 py-5">
          <div className="space-y-1.5">
            {badge}
            <h2
              id="modal-blur-title"
              className="text-lg font-bold tracking-tight text-efika-ink"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm text-efika-secondary leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-efika-border text-efika-secondary hover:bg-efika-linen-soft hover:text-efika-ink transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-efika-border bg-efika-canvas/70 px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
