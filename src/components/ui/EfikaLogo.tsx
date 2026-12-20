import { cn } from "@/lib/utils";

interface EfikaLogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: { width: 83, height: 24, className: "h-6 w-auto" },
  md: { width: 97, height: 28, className: "h-7 w-auto" },
  lg: { width: 124, height: 36, className: "h-9 w-auto" },
};

export function EfikaLogo({
  variant = "light",
  size = "md",
  className,
}: EfikaLogoProps) {
  const dims = SIZE_MAP[size];
  const src =
    variant === "dark"
      ? "/images/brand/efika-logo-dark.png"
      : "/images/brand/efika-logo-light.png";

  return (
    <span className={cn("inline-flex items-center select-none", className)}>
      <img
        src={src}
        alt="Efika Creative"
        width={dims.width}
        height={dims.height}
        decoding="async"
        className={cn("shrink-0 object-contain", dims.className)}
      />
    </span>
  );
}
