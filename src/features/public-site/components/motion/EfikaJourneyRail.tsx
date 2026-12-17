"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";

/**
 * Efika Creative's signature "Journey Thread" scroll compass:
 * A whisper-thin vertical hairline along the right viewport margin where
 * Efika's 4-point coral spark glides and rotates in lockstep with page scroll.
 */
export function EfikaJourneyRail() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.35,
  });

  const sparkY = useTransform(smoothProgress, [0, 1], [0, 112]);
  const sparkRotate = useTransform(smoothProgress, [0, 1], reduced ? [0, 0] : [0, 360]);
  const lineScaleY = useTransform(smoothProgress, [0, 1], [0.06, 1]);

  const [showTopHint, setShowTopHint] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTopHint(window.scrollY > 360);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 lg:flex">
      <button
        type="button"
        onClick={() => {
          const lenis = (
            window as Window & { __efikaLenis?: { scrollTo: (t: number) => void } }
          ).__efikaLenis;
          if (lenis) {
            lenis.scrollTo(0);
          } else {
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }}
        aria-label="Kembali ke atas halaman"
        title={showTopHint ? "Kembali ke atas" : "Progres halaman"}
        className="group relative flex h-[136px] w-7 items-start justify-center pt-2 cursor-pointer"
      >
        {/* Background track hairline */}
        <span
          aria-hidden="true"
          className="absolute top-2 bottom-2 w-px bg-[var(--pub-border-strong)]"
        />

        {/* Active coral journey thread */}
        <motion.span
          aria-hidden="true"
          style={{ scaleY: lineScaleY, transformOrigin: "top center" }}
          className="absolute top-2 bottom-2 w-[1.5px] bg-[#ff4632]"
        />

        {/* Rotating Efika 4-Point Spark Mark */}
        <motion.span
          style={{ y: sparkY, rotate: sparkRotate }}
          className="relative z-10 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--pub-bg)] shadow-xs transition-transform duration-200 group-hover:scale-125"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5 text-[#ff4632]"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 1.5C12.9 7.6 16.4 11.1 22.5 12C16.4 12.9 12.9 16.4 12 22.5C11.1 16.4 7.6 12.9 1.5 12C7.6 11.1 11.1 7.6 12 1.5Z" />
          </svg>
        </motion.span>
      </button>
    </div>
  );
}
