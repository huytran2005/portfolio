"use client";

import { motion } from "motion/react";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { SPRING_SNAPPY } from "@/lib/motion";

export function BackToTopButton() {
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();
  const motionOn = fxEnabled && !prefersReducedMotion;

  const handleClick = () => {
    window.scrollTo({
      top: 0,
      behavior: motionOn ? "smooth" : "instant",
    });
    window.history.replaceState(null, "", "#top");
  };

  return (
    <motion.button
      type="button"
      whileTap={motionOn ? { scale: 0.95 } : undefined}
      transition={SPRING_SNAPPY}
      onClick={handleClick}
      aria-label="Back to top"
      className="pixel-press inline-flex h-[76px] w-[76px] shrink-0 flex-col items-center justify-center gap-1 border-2 border-[#38BDF8] bg-[#0E1320] font-mono text-[10px] font-bold tracking-wider text-[#38BDF8] uppercase shadow-[3px_3px_0px_rgba(56,189,248,0.3)] hover:border-[#FBBF24] hover:bg-[#FBBF24] hover:text-[#090C14]"
    >
      <span aria-hidden="true" className="text-lg leading-none">
        ↑
      </span>
      <span>TOP</span>
    </motion.button>
  );
}
