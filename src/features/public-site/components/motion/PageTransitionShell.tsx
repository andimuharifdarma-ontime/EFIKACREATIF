"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";

const EASE_SPATIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Cold first-load stays instant (optimal LCP); every route navigation triggers the 3D Spatial Board transition.
let lastVisitedPath: string | null = null;

/**
 * Option 3 · Spatial 3D Perspective Page Transition (~680ms, 100% pure GPU):
 * - Subtle matte obsidian depth backdrop recedes behind the incoming board
 * - Incoming page glides smoothly up in 3D perspective (`rotateX: -11deg -> 0`, `scale: 0.91 -> 1`, `radius: 26px -> 0`)
 * - Clears `perspective` & `transform` on completion so nested `position: sticky` sections stay 100% native.
 */
export function PageTransitionShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [animating, setAnimating] = useState(
    () => typeof window !== "undefined" && lastVisitedPath !== null && lastVisitedPath !== pathname,
  );

  useEffect(() => {
    lastVisitedPath = pathname;
  }, [pathname]);

  if (reduced) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.16 }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div
      style={animating ? { perspective: "1300px" } : undefined}
      className="relative"
    >
      {/* Subtle 3D Spatial Recess Backdrop (fades out cleanly behind the rising page) */}
      {animating && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0.88 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.62, ease: EASE_SPATIAL }}
          className="pointer-events-none fixed inset-0 z-30 bg-[#141416]"
        />
      )}

      {/* Incoming Page Rising in 3D Perspective */}
      <motion.div
        initial={
          animating
            ? {
                y: "14vh",
                rotateX: -11,
                scale: 0.91,
                borderRadius: 26,
                opacity: 0.25,
                boxShadow: "0 -28px 70px rgba(0, 0, 0, 0.32)",
              }
            : false
        }
        animate={
          animating
            ? {
                y: 0,
                rotateX: 0,
                scale: 1,
                borderRadius: 0,
                opacity: 1,
                boxShadow: "0 0 0 rgba(0, 0, 0, 0)",
              }
            : undefined
        }
        transition={{ duration: 0.68, ease: EASE_SPATIAL }}
        onAnimationComplete={() => {
          if (animating) setAnimating(false);
        }}
        style={
          animating
            ? {
                transformOrigin: "center top",
                transformStyle: "preserve-3d",
                willChange: "transform, opacity",
                position: "relative",
                zIndex: 35,
                overflow: "hidden",
              }
            : { transform: "none" }
        }
        className="bg-[var(--pub-bg)]"
      >
        {children}
      </motion.div>
    </div>
  );
}
