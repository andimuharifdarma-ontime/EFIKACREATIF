"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { cn } from "@/lib/utils";

export type Gallery3DDirection = "left" | "right" | "wide";

interface Gallery3DStageSlotProps {
  children: ReactNode;
  direction: Gallery3DDirection;
  className?: string;
}

/**
 * Symmetric, fully reversible 3D scroll choreography for Karya Pilihan:
 * - Enter (0 -> 0.34): glides in from left/right side + behind + tilted from bottom (+18deg) -> settles flat
 * - Settled (0.34 -> 0.66): flat in place + interactive left/right horizontal sway on pointer move & scroll drift
 * - Exit (0.66 -> 1.0): recedes backward (scale 0.88) + tilts upward (-18deg) + gentle side drift
 * Reverses identically when scrolling back up. 100% pure GPU transforms (zero WebGL).
 */
export function Gallery3DStageSlot({
  children,
  direction,
  className,
}: Gallery3DStageSlotProps) {
  const reduced = useReducedMotion();
  const slotRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: slotRef,
    offset: ["start end", "end start"],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 165,
    damping: 26,
    mass: 0.38,
  });

  // Interactive horizontal sway (left/right) when cursor moves over the settled card
  const rawPointerX = useMotionValue(0);
  const smoothPointerX = useSpring(rawPointerX, {
    stiffness: 190,
    damping: 24,
    mass: 0.4,
  });

  const enterX = direction === "left" ? -92 : direction === "right" ? 92 : -52;
  const exitX = direction === "left" ? -44 : direction === "right" ? 44 : 44;
  const midDriftA = direction === "right" ? 10 : -10;
  const midDriftB = direction === "right" ? -10 : 10;

  const enterRY = direction === "left" ? 14 : direction === "right" ? -14 : 9;
  const exitRY = direction === "left" ? -9 : direction === "right" ? 9 : -9;

  const scrollX = useTransform(
    smoothScroll,
    [0, 0.34, 0.5, 0.66, 1],
    reduced ? [0, 0, 0, 0, 0] : [enterX, midDriftA, 0, midDriftB, exitX],
  );
  const rotateX = useTransform(
    smoothScroll,
    [0, 0.34, 0.66, 1],
    reduced ? [0, 0, 0, 0] : [18, 0, 0, -18],
  );
  const scrollRY = useTransform(
    smoothScroll,
    [0, 0.34, 0.66, 1],
    reduced ? [0, 0, 0, 0] : [enterRY, 0, 0, exitRY],
  );
  const scale = useTransform(
    smoothScroll,
    [0, 0.34, 0.66, 1],
    reduced ? [1, 1, 1, 1] : [0.88, 1, 1, 0.88],
  );
  const opacity = useTransform(
    smoothScroll,
    [0, 0.24, 0.76, 1],
    reduced ? [1, 1, 1, 1] : [0.48, 1, 1, 0.52],
  );

  // Horizontal pointer sway (left/right ±22px + subtle ±4deg rotateY) layered on an inner GPU node
  const swayX = useTransform(smoothPointerX, [-1, 1], reduced ? [0, 0] : [-22, 22]);
  const swayRY = useTransform(smoothPointerX, [-1, 1], reduced ? [0, 0] : [-4.5, 4.5]);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduced || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const normalized = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    rawPointerX.set(Math.max(-1, Math.min(1, normalized)));
  }

  return (
    <div
      ref={slotRef}
      style={{ perspective: "1200px" }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => rawPointerX.set(0)}
      className={cn("w-full", className)}
    >
      <motion.div
        style={{
          x: scrollX,
          rotateX,
          rotateY: scrollRY,
          scale,
          opacity,
          transformStyle: "preserve-3d",
        }}
        className="w-full will-change-transform"
      >
        <motion.div
          style={{ x: swayX, rotateY: swayRY, transformStyle: "preserve-3d" }}
          className="w-full will-change-transform"
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}
