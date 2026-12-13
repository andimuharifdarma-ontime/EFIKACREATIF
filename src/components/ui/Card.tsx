import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: "white" | "warm" | "dark";
}

export function Card({
  tone = "white",
  className,
  ...props
}: CardProps) {
  const toneClass =
    tone === "dark"
      ? "bg-efika-raisin text-white border-white/10"
      : tone === "warm"
        ? "bg-efika-linen border-efika-border text-efika-ink"
        : "bg-white border-efika-border text-efika-ink";

  return (
    <div
      className={cn("rounded-2xl border p-5 sm:p-6", toneClass, className)}
      {...props}
    />
  );
}

interface KpiCardProps {
  label: string;
  value: string | number;
  hint?: string;
  accent?: "default" | "coral" | "blue" | "orange" | "success";
}

const ACCENT_VALUE: Record<NonNullable<KpiCardProps["accent"]>, string> = {
  default: "text-efika-ink",
  coral: "text-efika-coral",
  blue: "text-efika-blue",
  orange: "text-efika-orange",
  success: "text-status-success",
};

export function KpiCard({
  label,
  value,
  hint,
  accent = "default",
}: KpiCardProps) {
  return (
    <Card className="p-5 flex flex-col justify-between gap-2">
      <p className="text-xs font-medium text-efika-secondary">{label}</p>
      <p className={cn("text-2xl sm:text-[28px] font-bold tracking-tight tabular-nums", ACCENT_VALUE[accent])}>
        {value}
      </p>
      {hint && <p className="text-xs text-efika-muted">{hint}</p>}
    </Card>
  );
}
