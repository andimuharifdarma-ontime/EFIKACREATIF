"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { cn } from "@/lib/utils";

interface GalleryPrintFrameProps {
  children: ReactNode;
  cursorLabel?: string;
  enableTilt?: boolean;
  immediate?: boolean;
  disableScrollPitch?: boolean;
  delay?: number;
  className?: string;
  onClick?: () => void;
}

/**
 * Physical 3D print-studio wrapper (100% pure GPU CSS 3D transforms):
 * - Optional scroll-driven 3D perspective pitch (`rotateX: 9deg -> 0deg -> -4deg`)
 * - Unmasks artworks smoothly like lifting a print sleeve (`clipPath` curtain reveal)
 * - Unclipped spring-lagged editorial cursor loupe (`cursorLabel`) on desktop fine pointers
 * - Optional micro-tactile 3D print weight tilt (`enableTilt`)
 */
export function GalleryPrintFrame({
  children,
  cursorLabel,
  enableTilt = false,
  immediate = false,
  disableScrollPitch = false,
  delay = 0,
  className,
  onClick,
}: GalleryPrintFrameProps) {
  const reduced = useReducedMotion();
  const outerRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  const skipScrollPitch = Boolean(reduced || immediate || disableScrollPitch);

  // Continuous 3D scroll perspective pitch (pure GPU compositor, zero React re-renders)
  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start end", "end start"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 26,
    mass: 0.35,
  });
  const scrollRotateX = useTransform(
    smoothScroll,
    [0, 0.35, 0.7, 1],
    skipScrollPitch ? [0, 0, 0, 0] : [9, 0, 0, -4.5],
  );
  const scrollScale = useTransform(
    smoothScroll,
    [0, 0.35, 0.78, 1],
    skipScrollPitch ? [1, 1, 1, 1] : [0.96, 1, 1, 0.975],
  );

  // Spring-lagged cursor loupe coordinates (120fps MotionValues)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 320, damping: 28, mass: 0.45 });
  const smoothY = useSpring(rawY, { stiffness: 320, damping: 28, mass: 0.45 });

  // Micro 3D print tilt (subtle ±3.5deg weight like holding a matte printed poster)
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const smoothRx = useSpring(rawRx, { stiffness: 220, damping: 24 });
  const smoothRy = useSpring(rawRy, { stiffness: 220, damping: 24 });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduced || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    rawX.set(x);
    rawY.set(y);

    if (enableTilt) {
      const nx = x / rect.width - 0.5;
      const ny = y / rect.height - 0.5;
      rawRx.set(-ny * 7);
      rawRy.set(nx * 7);
    }
  }

  function handlePointerLeave() {
    setHovered(false);
    setPressed(false);
    rawRx.set(0);
    rawRy.set(0);
  }

  const revealedState = reduced
    ? { opacity: 1 }
    : { clipPath: "inset(0% 0% 0% 0% round 16px)", opacity: 1, y: 0 };

  return (
    <div ref={outerRef} style={{ perspective: "1200px" }} className="w-full">
      <motion.div
        initial={
          immediate
            ? false
            : reduced || disableScrollPitch
              ? { opacity: 1 }
              : { clipPath: "inset(8% 0% 0% 0% round 16px)", opacity: 0.4, y: 20 }
        }
        animate={immediate ? revealedState : undefined}
        whileInView={immediate ? undefined : revealedState}
        viewport={immediate ? undefined : { once: true, amount: 0.14 }}
        transition={{ duration: 0.72, delay, ease: [0.23, 1, 0.32, 1] }}
        style={
          skipScrollPitch
            ? undefined
            : { rotateX: scrollRotateX, scale: scrollScale, transformStyle: "preserve-3d" }
        }
        className="relative w-full will-change-transform"
      >
        <motion.div
          onClick={onClick}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") {
              const rect = e.currentTarget.getBoundingClientRect();
              rawX.jump(e.clientX - rect.left);
              rawY.jump(e.clientY - rect.top);
              setHovered(true);
            }
          }}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerDown={() => setPressed(true)}
          onPointerUp={() => setPressed(false)}
          style={
            enableTilt && !reduced
              ? { rotateX: smoothRx, rotateY: smoothRy, transformStyle: "preserve-3d" }
              : undefined
          }
          className={cn(
            "relative will-change-transform",
            cursorLabel && "lg:cursor-none",
          )}
        >
          <div className={cn("relative overflow-hidden rounded-[16px]", className)}>
            {children}
          </div>

          {/* Unclipped tactile gallery loupe cursor (mouse-only desktop) */}
          {cursorLabel && !reduced && (
            <motion.span
              aria-hidden="true"
              style={{ x: smoothX, y: smoothY }}
              animate={{
                opacity: hovered ? 1 : 0,
                scale: hovered ? (pressed ? 0.88 : 1) : 0.72,
              }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              className="pointer-events-none hidden lg:inline-flex items-center justify-center absolute top-0 left-0 z-30 -ml-11 -mt-11 h-[88px] w-[88px] rounded-full border border-white/30 bg-[#1c1c1e]/86 text-[11.5px] font-semibold tracking-wide text-[#faf8f5] backdrop-blur-md shadow-xl"
            >
              {cursorLabel}
            </motion.span>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
