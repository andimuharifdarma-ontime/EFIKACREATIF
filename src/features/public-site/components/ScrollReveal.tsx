"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ScrollRevealProps {
  children: ReactNode;
  variant?: "up" | "scale";
  className?: string;
  delayMs?: number;
}

/**
 * Uses native CSS Scroll-Driven Animations (`animation-timeline: view()`) on
 * modern browsers, and falls back gracefully to IntersectionObserver on older
 * browsers. Always respects `prefers-reduced-motion`.
 */
export function ScrollReveal({
  children,
  variant = "up",
  className,
  delayMs = 0,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [fallbackState, setFallbackState] = useState<"native" | "hidden" | "visible">("native");

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const supportsViewTimeline =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("(animation-timeline: view()) and (animation-range: entry)");

    if (supportsViewTimeline) return;

    const node = ref.current;
    if (!node) return;

    setFallbackState("hidden");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setFallbackState("visible");
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const nativeClass = variant === "scale" ? "efika-scroll-scale" : "efika-scroll-up";

  return (
    <div
      ref={ref}
      style={fallbackState !== "native" && delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={cn(
        fallbackState === "native" && nativeClass,
        fallbackState === "hidden" && "efika-io-hidden",
        fallbackState === "visible" && "efika-io-visible",
        className,
      )}
    >
      {children}
    </div>
  );
}
