"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

/**
 * Ultra-lightweight Lenis inertia smooth scroll (~3KB, pure RAF lerp, zero WebGL).
 * Automatically disables itself when the user prefers reduced motion and resets
 * cleanly to top on route navigation.
 */
export function LenisSmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.095,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    // Expose a clean hook for route resets and back-to-top actions
    (window as Window & { __efikaLenis?: Lenis }).__efikaLenis = lenis;

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      delete (window as Window & { __efikaLenis?: Lenis }).__efikaLenis;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || window.location.hash) return;
    const lenis = (window as Window & { __efikaLenis?: Lenis }).__efikaLenis;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return null;
}
