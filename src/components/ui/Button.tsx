import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "coral"
  | "blue"
  | "orange"
  | "dark"
  | "outline"
  | "ghost"
  | "whatsapp"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  coral:
    "bg-efika-coral text-white hover:bg-efika-coral-hover shadow-xs border border-transparent",
  blue:
    "bg-efika-blue text-white hover:bg-efika-blue-hover shadow-xs border border-transparent",
  orange:
    "bg-efika-orange text-white hover:bg-[#ea741c] shadow-xs border border-transparent",
  dark:
    "bg-efika-raisin text-white hover:bg-[#333336] shadow-xs border border-transparent",
  outline:
    "bg-white text-efika-ink border border-efika-border hover:border-efika-border-strong hover:bg-efika-canvas",
  ghost:
    "bg-transparent text-efika-secondary hover:bg-efika-linen-soft hover:text-efika-ink border border-transparent",
  whatsapp:
    "bg-[#15803D] text-white hover:bg-[#166534] shadow-xs border border-transparent",
  danger:
    "bg-status-danger text-white hover:bg-[#b91c1c] shadow-xs border border-transparent",
};

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3.5 py-2 text-xs rounded-lg gap-1.5",
  md: "min-h-11 px-4.5 py-2.5 text-sm rounded-xl gap-2",
  lg: "min-h-12 px-6 py-3 text-sm rounded-full gap-2.5",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "coral",
      size = "md",
      loading = false,
      disabled,
      children,
      type = "button",
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center font-semibold transition-all duration-150 ease-out active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
          VARIANT_STYLES[variant],
          SIZE_STYLES[size],
          className,
        )}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />}
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
