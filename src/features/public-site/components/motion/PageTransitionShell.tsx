"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

const EASE_SHUTTER: [number, number, number, number] = [0.77, 0, 0.175, 1];
const EASE_SETTLE: [number, number, number, number] = [0.23, 1, 0.32, 1];

/**
 * Lightweight modern Web3 editorial page transition (GPU-only transform + opacity):
 * - Top 2px coral laser sweep indicating route arrival
 * - Non-blocking silk shutter lift (`scaleY: 1 -> 0`) that never traps pointer clicks
 * - Subtle spatial depth settle on incoming route content
 */
export function PageTransitionShell({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();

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
    <div className="relative">
      {/* Top Coral Silk Thread Sweep */}
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: 1, opacity: 0 }}
        transition={{
          scaleX: { duration: 0.42, ease: EASE_SHUTTER },
          opacity: { duration: 0.24, delay: 0.34, ease: "easeOut" },
        }}
        style={{ transformOrigin: "left center" }}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-gradient-to-r from-[#ff4632] via-[#ff8528] to-[#ff4632]"
      />

      {/* Non-Blocking Editorial Silk Curtain Lift */}
      <motion.div
        aria-hidden="true"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        transition={{ duration: 0.44, ease: EASE_SHUTTER }}
        style={{ transformOrigin: "top center" }}
        className="pointer-events-none fixed inset-0 z-40 bg-[var(--pub-bg,#faf8f5)] will-change-transform"
      />

      {/* Incoming Page Spatial Depth Settle */}
      <motion.div
        initial={{ opacity: 0.01, y: 18, scale: 0.994 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.48, delay: 0.06, ease: EASE_SETTLE }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
