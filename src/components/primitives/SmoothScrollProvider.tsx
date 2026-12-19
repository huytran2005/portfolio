"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { MotionConfig } from "motion/react";
import { useMotionPreference } from "@/hooks/useMotionPreference";

/**
 * Wraps the app in Framer Motion's `MotionConfig` synchronized with `fxEnabled`
 * and initializes Lenis smooth scrolling on desktop pointer devices only.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();
  const isMotionActive = fxEnabled && !prefersReducedMotion;

  useEffect(() => {
    if (!isMotionActive || typeof window === "undefined") return;

    // Keep native inertial scrolling on touch / coarse-pointer devices
    const isTouchDevice =
      window.matchMedia("(pointer: coarse)").matches ||
      navigator.maxTouchPoints > 0;
    if (isTouchDevice) return;

    const lenis = new Lenis({
      duration: 0.9,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [isMotionActive]);

  return (
    <MotionConfig reducedMotion={isMotionActive ? "never" : "always"}>
      {children}
    </MotionConfig>
  );
}
