"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { ROUTE_TRANSITION } from "@/lib/motion";

/**
 * Route transition fallback wrapper for browsers without native View Transitions API.
 */
export default function Template({ children }: { children: ReactNode }) {
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();

  if (!fxEnabled || prefersReducedMotion) {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={ROUTE_TRANSITION}
    >
      {children}
    </motion.div>
  );
}
