"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { PaperPlaneOverlay } from "./PaperPlaneOverlay";

const EASE_SETTLE: [number, number, number, number] = [0.23, 1, 0.32, 1];

// Tracks last rendered path so cold first-load stays instant (optimal LCP),
// while every subsequent route switch triggers the full Slow-Mo Origami Paper Airplane transition.
let lastVisitedPath: string | null = null;

export function PageTransitionShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [playPlane, setPlayPlane] = useState(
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
    <div className="relative">
      {playPlane && <PaperPlaneOverlay onComplete={() => setPlayPlane(false)} />}

      <motion.div
        initial={playPlane ? { opacity: 0.35, y: 14, scale: 0.978 } : false}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, delay: 0.18, ease: EASE_SETTLE }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
