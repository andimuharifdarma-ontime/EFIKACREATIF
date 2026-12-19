"use client";

import { Calendar } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoState } from "@/lib/data/demo-store";
import { sortStudioProjectsByUrgency } from "@/lib/domain/business-rules";
import { formatDateWib, formatDeadlineCountdown } from "@/lib/utils";

export default function StudioCalendarPage() {
  const { state } = useDemoState();
  const sorted = sortStudioProjectsByUrgency(state.projects);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-efika-orange">
          Kalender Tenggat &amp; Beban Tim Studio (WIB)
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-efika-ink">
          Linimasa Deadline Proyek
        </h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {sorted.map((prj) => {
          const cd = formatDeadlineCountdown(prj.deadlineAt);
          return (
            <Card key={prj.id} className="p-5 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-efika-muted">
                  <Calendar className="h-3.5 w-3.5 text-efika-orange" strokeWidth={1.75} />
                  {formatDateWib(prj.deadlineAt)}
                </div>
                <p className="text-sm font-bold text-efika-ink">
                  {prj.code} · {prj.brandName}
                </p>
                <p className="text-xs text-efika-secondary">
                  PIC: {prj.picDesignerName ?? "Belum ditentukan"}
                  {prj.supportDesigners.length > 0 && ` · Tim: ${prj.supportDesigners.join(", ")}`}
                </p>
              </div>
              <StatusBadge
                label={prj.status === "selesai" ? "Selesai" : cd.label}
                tone={prj.status === "selesai" ? "success" : cd.isUrgent ? "danger" : "orange"}
              />
            </Card>
          );
        })}
      </div>
    </div>
  );
}
