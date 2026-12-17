"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

interface ScrollParallaxColumnProps {
  children: ReactNode;
  offset?: number;
  className?: string;
}

/**
 * Lightweight GPU multi-plane scroll depth layer for asymmetric gallery spreads.
 * Drives `translate3d` smoothly via spring-damped MotionValues (zero React re-renders).
 */
export function ScrollParallaxColumn({
  children,
  offset = 24,
  className,
}: ScrollParallaxColumnProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    mass: 0.35,
  });

  const y = useTransform(
    smoothProgress,
    [0, 1],
    reduced ? [0, 0] : [offset, -offset],
  );

  return (
    <motion.div
      ref={ref}
      style={{ y }}
      className={cn("will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
}
