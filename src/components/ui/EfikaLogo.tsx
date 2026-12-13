import { cn } from "@/lib/utils";

interface EfikaLogoProps {
  variant?: "light" | "dark" | "coral" | "icon-only";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function EfikaLogo({
  variant = "light",
  size = "md",
  className,
}: EfikaLogoProps) {
  const iconDim = size === "sm" ? 22 : size === "lg" ? 32 : 26;
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  const wordColor =
    variant === "dark" || variant === "coral"
      ? "text-white"
      : "text-efika-ink";

  const sparkFill =
    variant === "coral" ? "#FFFFFF" : "url(#efika-spark-grad)";

  return (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="efika-spark-grad" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8528" />
            <stop offset="50%" stopColor="#FB602E" />
            <stop offset="100%" stopColor="#FF4632" />
          </linearGradient>
        </defs>
        <path
          d="M16 2C17.4 9.5 22.5 14.6 30 16C22.5 17.4 17.4 22.5 16 30C14.6 22.5 9.5 17.4 2 16C9.5 14.6 14.6 9.5 16 2Z"
          fill={sparkFill}
        />
        <circle
          cx="16"
          cy="16"
          r="3.2"
          fill={variant === "dark" ? "#202020" : variant === "coral" ? "#FF4632" : "#FAF8F5"}
        />
      </svg>
      {variant !== "icon-only" && (
        <span className={cn("font-bold tracking-tight lowercase leading-none", textSize, wordColor)}>
          efika
        </span>
      )}
    </span>
  );
}
