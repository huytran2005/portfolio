"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useMotionPreference } from "@/hooks/useMotionPreference";

interface LeetCodeBotGrinderProps {
  boostActive: boolean;
  isInView: boolean;
}

/**
 * 11x12 "Late-Night Grinder" Pixel Bot seated at a glowing pixel laptop
 * on the top-right ledge above the LeetCode Heatmap.
 */
export function LeetCodeBotGrinder({
  boostActive,
  isInView,
}: LeetCodeBotGrinderProps) {
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();
  const animate = fxEnabled && !prefersReducedMotion && isInView;

  const [blink, setBlink] = useState(false);

  useEffect(() => {
    if (!animate) return;
    const id = window.setInterval(() => {
      setBlink(true);
      const t = window.setTimeout(() => setBlink(false), 140);
      return () => window.clearTimeout(t);
    }, 3600);
    return () => window.clearInterval(id);
  }, [animate]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative flex items-end gap-1 select-none"
    >
      {/* Tiny Pixel Laptop casting subtle cyan screen glow onto bot visor */}
      <div className="relative flex flex-col items-end">
        {/* Floating `AC` / coffee steam particles */}
        {animate && (
          <motion.span
            animate={{
              y: [0, -14],
              opacity: [0, 0.9, 0],
            }}
            transition={{
              duration: boostActive ? 1.1 : 2.4,
              repeat: Infinity,
              ease: "easeOut",
            }}
            className="mb-0.5 font-mono text-[8px] font-bold text-[#38BDF8]"
          >
            AC
          </motion.span>
        )}

        <svg
          width="24"
          height="18"
          viewBox="0 0 12 9"
          shapeRendering="crispEdges"
          className="pixelated"
        >
          {/* Laptop screen */}
          <rect x="0" y="0" width="8" height="6" fill="#1E293B" />
          <motion.rect
            x="1"
            y="1"
            width="6"
            height="4"
            fill="#38BDF8"
            animate={
              animate ? { opacity: [0.55, 0.95, 0.6] } : { opacity: 0.7 }
            }
            transition={
              animate
                ? { duration: boostActive ? 0.45 : 1.4, repeat: Infinity }
                : undefined
            }
          />
          {/* Laptop base keyboard */}
          <rect x="2" y="6" width="10" height="2" fill="#8f9bb3" />
          <rect x="0" y="8" width="12" height="1" fill="#0F172A" />
        </svg>
      </div>

      {/* 11x12 Pixel Bot facing left toward laptop */}
      <motion.div
        animate={
          animate
            ? { y: boostActive ? [0, -2, 0] : [0, -0.8, 0] }
            : { y: 0 }
        }
        transition={
          animate
            ? {
                duration: boostActive ? 0.28 : 1.1,
                repeat: Infinity,
                ease: "easeInOut",
              }
            : undefined
        }
        className="-ml-1"
        style={{ transform: "scaleX(-1)" }}
      >
        <svg
          width="32"
          height="36"
          viewBox="0 0 11 12"
          shapeRendering="crispEdges"
          className="pixelated overflow-visible"
        >
          {/* Antenna */}
          <rect
            x="5"
            y="0"
            width="1.02"
            height="1.02"
            fill={boostActive ? "#F59E0B" : "#38BDF8"}
          />
          <rect x="5" y="1" width="1.02" height="1.02" fill="#8f9bb3" />
          {/* Head */}
          <rect x="2" y="2" width="7.02" height="1.02" fill="#dfe5f1" />
          <rect x="1" y="3" width="1.02" height="3.02" fill="#dfe5f1" />
          <rect x="9" y="3" width="1.02" height="3.02" fill="#dfe5f1" />
          <rect x="2" y="6" width="7.02" height="1.02" fill="#dfe5f1" />
          {/* Visor */}
          <rect x="2" y="3" width="7.02" height="3.02" fill="#151a24" />
          {/* Eyes: happy (^ ^) on boost, blink or focused */}
          {boostActive ? (
            <>
              <rect x="3" y="3" width="1.02" height="1.02" fill="#38BDF8" />
              <rect x="7" y="3" width="1.02" height="1.02" fill="#38BDF8" />
              <rect x="2" y="4" width="1.02" height="1.02" fill="#38BDF8" />
              <rect x="4" y="4" width="1.02" height="1.02" fill="#38BDF8" />
              <rect x="6" y="4" width="1.02" height="1.02" fill="#38BDF8" />
              <rect x="8" y="4" width="1.02" height="1.02" fill="#38BDF8" />
            </>
          ) : blink ? (
            <>
              <rect x="2" y="4" width="2.02" height="1.02" fill="#38BDF8" />
              <rect x="7" y="4" width="2.02" height="1.02" fill="#38BDF8" />
            </>
          ) : (
            <>
              <rect x="3" y="3.5" width="1.5" height="2" fill="#38BDF8" />
              <rect x="6.5" y="3.5" width="1.5" height="2" fill="#38BDF8" />
            </>
          )}
          {/* Neck & Torso */}
          <rect x="3" y="7" width="5.02" height="1.02" fill="#8f9bb3" />
          <rect x="2" y="8" width="7.02" height="1.02" fill="#dfe5f1" />
          <rect x="5" y="8" width="1.02" height="1.02" fill="#38BDF8" />
          <rect x="3" y="9" width="5.02" height="1.02" fill="#dfe5f1" />
          {/* Typing hands */}
          <motion.g
            animate={
              animate
                ? { y: [0, 0.8, 0] }
                : { y: 0 }
            }
            transition={
              animate
                ? {
                    duration: boostActive ? 0.16 : 0.34,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : undefined
            }
          >
            <rect x="1" y="8.5" width="1.2" height="1.8" fill="#8f9bb3" />
            <rect x="9" y="8.5" width="1.2" height="1.8" fill="#8f9bb3" />
          </motion.g>
          {/* Seated legs */}
          <rect x="3" y="10" width="1.02" height="1.02" fill="#dfe5f1" />
          <rect x="7" y="10" width="1.02" height="1.02" fill="#dfe5f1" />
          <rect x="2" y="11" width="2.02" height="1.02" fill="#8f9bb3" />
          <rect x="7" y="11" width="2.02" height="1.02" fill="#8f9bb3" />
        </svg>
      </motion.div>
    </div>
  );
}
