"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { EASE_OUT_EXPO } from "@/lib/motion";

interface RevealGroupProps {
  children: ReactNode;
  className?: string;
  staggerMs?: number;
}

interface RevealItemProps {
  children: ReactNode;
  className?: string;
  yOffset?: number;
}

const groupVariants = {
  hidden: {},
  visible: (staggerSec: number) => ({
    transition: {
      staggerChildren: staggerSec,
    },
  }),
};

const itemVariants = {
  hidden: (yOffset: number) => ({
    opacity: 0,
    y: yOffset,
  }),
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.42,
      ease: EASE_OUT_EXPO,
    },
  },
};

/**
 * Scroll-choreographed container that staggers child `RevealItem`s once in view.
 * Renders immediately without hiding content when FX is off or reduced-motion is active.
 */
export function RevealGroup({
  children,
  className = "",
  staggerMs = 55,
}: RevealGroupProps) {
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();

  if (!fxEnabled || prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={groupVariants}
      custom={staggerMs / 1000}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Individual staggered item inside a `RevealGroup` using GPU-composited properties only.
 */
export function RevealItem({
  children,
  className = "",
  yOffset = 14,
}: RevealItemProps) {
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();

  if (!fxEnabled || prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div variants={itemVariants} custom={yOffset} className={className}>
      {children}
    </motion.div>
  );
}
