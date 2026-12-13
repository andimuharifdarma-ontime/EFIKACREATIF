import { cn } from "@/lib/utils";

export type StatusTone =
  | "neutral"
  | "coral"
  | "blue"
  | "orange"
  | "success"
  | "warning"
  | "danger";

interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
  showDot?: boolean;
  className?: string;
}

const TONE_MAP: Record<StatusTone, { wrap: string; dot: string }> = {
  neutral: {
    wrap: "bg-efika-linen-soft text-efika-secondary border-efika-border",
    dot: "bg-efika-muted",
  },
  coral: {
    wrap: "bg-efika-coral-soft text-[#c62c1c] border-[#ffd4ce]",
    dot: "bg-efika-coral",
  },
  blue: {
    wrap: "bg-efika-blue-soft text-[#0044c2] border-[#cddfff]",
    dot: "bg-efika-blue",
  },
  orange: {
    wrap: "bg-efika-orange-soft text-[#c25a0a] border-[#ffd8ba]",
    dot: "bg-efika-orange",
  },
  success: {
    wrap: "bg-status-success-soft text-status-success border-[#bbf7d0]",
    dot: "bg-status-success",
  },
  warning: {
    wrap: "bg-status-warning-soft text-status-warning border-[#fde68a]",
    dot: "bg-status-warning",
  },
  danger: {
    wrap: "bg-status-danger-soft text-status-danger border-[#fecaca]",
    dot: "bg-status-danger",
  },
};

export function StatusBadge({
  label,
  tone = "neutral",
  showDot = true,
  className,
}: StatusBadgeProps) {
  const styles = TONE_MAP[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-none whitespace-nowrap",
        styles.wrap,
        className,
      )}
    >
      {showDot && <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", styles.dot)} />}
      {label}
    </span>
  );
}
