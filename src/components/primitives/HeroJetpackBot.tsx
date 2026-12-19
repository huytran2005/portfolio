"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useMotionPreference } from "@/hooks/useMotionPreference";

interface HeroJetpackBotProps {
  /** Whether jetpack thrusters are actively firing (flying vs landed). */
  flying?: boolean;
  /** Forward/backward tilt angle in degrees. */
  tiltDeg?: number;
  /** Facing direction: 1 = right, -1 = left. */
  facing?: 1 | -1;
  /** Optional click handler (e.g. celebratory spin + happy eyes). */
  interactive?: boolean;
  /** Stagger blink delay in seconds. */
  blinkDelay?: number;
  className?: string;
}

/**
 * High-craft Cyber/Mecha Jetpack Bot rig for Hero.
 * Features mouse-tracking eyes via MotionValues (zero setState on mousemove),
 * plasma jetpack exhaust when flying, happy eyes + spin on click, and full
 * `useMotionPreference` compliance.
 */
export function HeroJetpackBot({
  flying = false,
  tiltDeg = 0,
  facing = 1,
  interactive = true,
  blinkDelay = 0,
  className = "h-10 w-10",
}: HeroJetpackBotProps) {
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();
  const motionOn = fxEnabled && !prefersReducedMotion;
  const botRef = useRef<HTMLDivElement | null>(null);
  const [happy, setHappy] = useState(false);
  const [spinCount, setSpinCount] = useState(0);

  const eyeX = useMotionValue(0);
  const eyeY = useMotionValue(0);
  const smoothEyeX = useSpring(eyeX, { stiffness: 260, damping: 24 });
  const smoothEyeY = useSpring(eyeY, { stiffness: 260, damping: 24 });

  // Track pointer smoothly across Hero without triggering React re-renders
  useEffect(() => {
    if (!motionOn || typeof window === "undefined") {
      eyeX.set(0);
      eyeY.set(0);
      return;
    }

    const mql = window.matchMedia("(pointer: fine)");
    if (!mql.matches) return;

    const onMove = (e: globalThis.MouseEvent) => {
      const el = botRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist < 420) {
        const clampedX = Math.max(-1.6, Math.min(1.6, (dx / 140) * 1.6)) * facing;
        const clampedY = Math.max(-1.2, Math.min(1.2, (dy / 140) * 1.2));
        eyeX.set(clampedX);
        eyeY.set(clampedY);
      } else {
        eyeX.set(0);
        eyeY.set(0);
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [motionOn, facing, eyeX, eyeY]);

  const handleClick = () => {
    if (!interactive || !motionOn) return;
    setHappy(true);
    setSpinCount((c) => c + 1);
    window.setTimeout(() => setHappy(false), 1000);
  };

  return (
    <motion.div
      ref={botRef}
      onClick={handleClick}
      className={`inline-block select-none ${
        interactive && motionOn ? "cursor-pointer" : ""
      } ${className}`}
      animate={
        motionOn
          ? {
              rotate: tiltDeg,
              scaleX: facing,
              y: flying ? [0, -2.5, 0] : [0, -0.8, 0],
              rotateY: spinCount * 360,
            }
          : { rotate: 0, scaleX: facing, y: 0, rotateY: 0 }
      }
      transition={
        motionOn
          ? {
              rotate: { type: "spring", stiffness: 260, damping: 22 },
              scaleX: { duration: 0.15 },
              rotateY: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
              y: {
                duration: flying ? 0.9 : 2.2,
                repeat: Infinity,
                ease: "easeInOut",
              },
            }
          : { duration: 0 }
      }
    >
      <svg
        viewBox="0 0 36 36"
        className="h-full w-full overflow-visible"
        aria-hidden="true"
      >
        {/* Ground Shadow when landed */}
        {!flying && (
          <ellipse
            cx="18"
            cy="33.5"
            rx="7.5"
            ry="1.6"
            fill="#000000"
            opacity="0.6"
          />
        )}

        {/* Mini Back Jetpack */}
        <rect x="6" y="16" width="4.5" height="9" rx="1" fill="#334366" />
        <rect x="7" y="17.5" width="2.5" height="3" fill="#F59E0B" />

        {/* Jetpack Cyan Plasma Flame when flying */}
        {motionOn && flying && (
          <motion.g
            style={{ transformBox: "fill-box", transformOrigin: "50% 0%" }}
            animate={{ scaleY: [0.75, 1.35, 0.85], opacity: [0.75, 1, 0.8] }}
            transition={{ duration: 0.18, repeat: Infinity, ease: "easeInOut" }}
          >
            <polygon points="6.5,25 10,25 8.2,33" fill="#38BDF8" />
            <polygon points="7.3,25 9.2,25 8.2,29.5" fill="#FFFFFF" />
          </motion.g>
        )}

        {/* Legs (tucked when flying, planted when landed) */}
        <motion.g
          animate={
            motionOn && flying ? { rotate: -14, y: -1 } : { rotate: 0, y: 0 }
          }
          style={{ transformBox: "fill-box", transformOrigin: "50% 0%" }}
          transition={{ duration: 0.2 }}
        >
          <rect x="13" y="26" width="3.2" height="5.5" rx="1" fill="#E6EDF7" />
          <rect x="12.5" y="30" width="4" height="1.8" rx="0.5" fill="#38BDF8" />
          <rect x="19.5" y="26" width="3.2" height="5.5" rx="1" fill="#9AA8C2" />
          <rect x="19" y="30" width="4" height="1.8" rx="0.5" fill="#38BDF8" />
        </motion.g>

        {/* Cyber Torso & Core */}
        <rect x="10.5" y="16" width="15" height="10.5" rx="2" fill="#334366" />
        <rect x="12" y="17.5" width="12" height="7.5" rx="1" fill="#0F172A" />
        <rect x="15.5" y="19.5" width="5" height="2.5" rx="0.5" fill="#38BDF8" />
        {/* Shoulder armor plates */}
        <rect x="9.5" y="16" width="2.5" height="4" rx="1" fill="#E6EDF7" />
        <rect x="24" y="16" width="2.5" height="4" rx="1" fill="#E6EDF7" />

        {/* Dual Antenna */}
        <rect x="17" y="1.5" width="2" height="3.5" fill="#9AA8C2" />
        <circle cx="18" cy="1.8" r="1.6" fill="#F59E0B" />

        {/* Mecha Head + Glowing Visor */}
        <rect x="8.5" y="5" width="19" height="11" rx="2.5" fill="#E6EDF7" />
        <rect x="10" y="6.5" width="16" height="8" rx="1.5" fill="#090C14" />

        {/* Eyes: Happy (^ ^) on click OR mouse-tracking + irregular blink */}
        {happy ? (
          <g fill="none" stroke="#38BDF8" strokeWidth="1.6" strokeLinecap="square">
            <path d="M12.5 11.2 L14.2 9.4 L15.8 11.2" />
            <path d="M20.2 11.2 L21.8 9.4 L23.5 11.2" />
          </g>
        ) : (
          <motion.g style={{ x: smoothEyeX, y: smoothEyeY }}>
            <motion.g
              style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
              animate={
                motionOn
                  ? { scaleY: [1, 1, 0.12, 1, 1] }
                  : { scaleY: 1 }
              }
              transition={
                motionOn
                  ? {
                      duration: 3.8,
                      repeat: Infinity,
                      times: [0, 0.88, 0.92, 0.96, 1],
                      delay: blinkDelay,
                    }
                  : undefined
              }
            >
              <rect x="12.5" y="9" width="3" height="2.6" rx="0.6" fill="#38BDF8" />
              <rect x="20.5" y="9" width="3" height="2.6" rx="0.6" fill="#38BDF8" />
            </motion.g>
          </motion.g>
        )}

        {/* Front Tool Arm */}
        <rect x="25" y="18.5" width="4" height="2.2" rx="0.8" fill="#E6EDF7" />
        <rect x="28.5" y="18" width="2.2" height="3.2" rx="0.5" fill="#F59E0B" />
      </svg>
    </motion.div>
  );
}
