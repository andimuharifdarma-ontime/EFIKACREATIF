"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, History } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { AuditLogItem } from "@/lib/domain/types";
import { cn, formatDateTimeWib } from "@/lib/utils";

const PAGE_SIZE = 6;

interface AuditTrailCardProps {
  logs: AuditLogItem[];
}

export function AuditTrailCard({ logs }: AuditTrailCardProps) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(logs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visibleLogs = logs.slice(startIdx, startIdx + PAGE_SIZE);

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-efika-blue" strokeWidth={1.75} />
          <h2 className="text-sm font-bold text-efika-ink">
            Log Aktivitas Real-Time (Audit Trail)
          </h2>
        </div>
        {logs.length > 0 && (
          <span className="text-xs text-efika-muted tabular-nums">
            Menampilkan {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, logs.length)} dari{" "}
            {logs.length} aktivitas
          </span>
        )}
      </div>

      {logs.length === 0 ? (
        <p className="text-xs text-efika-muted">Belum ada catatan aktivitas.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {visibleLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-efika-border bg-efika-canvas p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-white border border-efika-border px-2 py-0.5 text-[11px] font-bold text-efika-blue">
                    {log.entityCode}
                  </span>
                  <span className="text-[11px] text-efika-muted tabular-nums">
                    {formatDateTimeWib(log.createdAt)}
                  </span>
                </div>
                <p className="text-xs font-semibold text-efika-ink">{log.actorName}</p>
                <p className="text-xs text-efika-secondary leading-relaxed">{log.action}</p>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-3 border-t border-efika-border pt-3">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-efika-border bg-white px-2.5 py-1.5 text-xs font-semibold text-efika-ink hover:bg-efika-canvas disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Sebelumnya</span>
              </button>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPage(num)}
                    aria-current={num === safePage ? "page" : undefined}
                    className={cn(
                      "inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-semibold tabular-nums transition-colors cursor-pointer",
                      num === safePage
                        ? "bg-efika-blue text-white"
                        : "border border-efika-border bg-white text-efika-secondary hover:text-efika-ink hover:bg-efika-canvas",
                    )}
                  >
                    {num}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-efika-border bg-white px-2.5 py-1.5 text-xs font-semibold text-efika-ink hover:bg-efika-canvas disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Berikutnya</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </>
      )}
    </Card>
  );
}
