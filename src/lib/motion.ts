import type { Transition } from "motion/react";

/**
 * Centralized physics & easing curves shared across route transitions,
 * scroll choreography, layout morphing, and pixel-bot motion.
 */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export const EASE_IN_OUT_QUART = [0.76, 0, 0.24, 1] as const;

export const SPRING_SNAPPY: Transition = {
  type: "spring",
  stiffness: 320,
  damping: 30,
  mass: 0.8,
};

export const SPRING_GENTLE: Transition = {
  type: "spring",
  stiffness: 180,
  damping: 24,
  mass: 1,
};

export const ROUTE_TRANSITION: Transition = {
  duration: 0.28,
  ease: EASE_OUT_EXPO,
};
