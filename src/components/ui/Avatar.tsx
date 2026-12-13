import { cn, getInitials } from "@/lib/utils";

interface AvatarProps {
  name: string;
  tone?: "coral" | "blue" | "orange" | "dark" | "linen";
  size?: "sm" | "md" | "lg";
}

const TONE_STYLES = {
  coral: "bg-efika-coral-soft text-efika-coral border-[#ffd4ce]",
  blue: "bg-efika-blue-soft text-efika-blue border-[#cddfff]",
  orange: "bg-efika-orange-soft text-efika-orange border-[#ffd8ba]",
  dark: "bg-efika-raisin text-white border-efika-raisin",
  linen: "bg-efika-linen text-efika-ink border-efika-border",
};

const SIZE_STYLES = {
  sm: "h-8 w-8 text-xs",
  md: "h-9 w-9 text-xs",
  lg: "h-11 w-11 text-sm",
};

export function Avatar({ name, tone = "linen", size = "md" }: AvatarProps) {
  return (
    <span
      title={name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border font-bold tracking-tight select-none",
        TONE_STYLES[tone],
        SIZE_STYLES[size],
      )}
    >
      {getInitials(name)}
    </span>
  );
}
