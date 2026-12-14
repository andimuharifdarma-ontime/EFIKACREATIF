import { cn } from "@/lib/utils";

interface EfikaLogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 20, text: "text-[17px]" },
  md: { icon: 24, text: "text-[19px]" },
  lg: { icon: 28, text: "text-[22px]" },
};

export function EfikaLogo({
  variant = "light",
  size = "md",
  className,
}: EfikaLogoProps) {
  const { icon, text } = SIZE_MAP[size];
  return (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <img
        src="/images/figma/efika-mark.svg"
        alt=""
        width={icon}
        height={icon}
        className="shrink-0"
      />
      <span
        className={cn(
          "font-bold tracking-[-0.02em] leading-none",
          text,
          variant === "dark" ? "text-white" : "text-[#1c1c1e]",
        )}
      >
        efika
      </span>
    </span>
  );
}
