"use client";

import { motion } from "motion/react";
import { useMotionPreference } from "@/hooks/useMotionPreference";

export type PixelBotVariant =
  | "painter"
  | "walker"
  | "drone"
  | "idle"
  | "climb"
  | "pull"
  | "hammer"
  | "wrench";

interface PixelBotSpriteProps {
  variant?: PixelBotVariant;
  className?: string;
  /** Kept for backwards compatibility; ignored when using GPU-composited motion. */
  intervalMs?: number;
  /** Stagger offset (seconds) for breathing/blinking so twin bots don't sync. */
  blinkDelay?: number;
  /** Visual tilt/active state override. */
  isActive?: boolean;
}

/**
 * Articulated 32x32 retro-futuristic bot rig powered by `motion/react`.
 * Separates contact shadow, legs, torso/head breathing, visor eyes, and arms/rotors
 * using GPU-composited transforms with zero `setInterval` React re-renders.
 */
export function PixelBotSprite({
  variant = "walker",
  className = "h-10 w-10",
  blinkDelay = 0,
  isActive = true,
}: PixelBotSpriteProps) {
  const { fxEnabled } = useMotionPreference();
  const animate = fxEnabled && isActive;

  if (variant === "drone") {
    return (
      <svg
        viewBox="0 0 36 22"
        className={`overflow-visible ${className}`}
        aria-hidden="true"
      >
        {/* Left & Right Spinning Rotors (centered on each rotor stalk) */}
        <motion.g
          style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
          animate={animate ? { scaleX: [1, 0.2, 1] } : { scaleX: 1 }}
          transition={
            animate
              ? { duration: 0.14, repeat: Infinity, ease: "linear" }
              : undefined
          }
        >
          <rect x="2" y="3" width="10" height="2" rx="1" fill="#E6EDF7" />
        </motion.g>
        <motion.g
          style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
          animate={animate ? { scaleX: [0.2, 1, 0.2] } : { scaleX: 1 }}
          transition={
            animate
              ? { duration: 0.14, repeat: Infinity, ease: "linear" }
              : undefined
          }
        >
          <rect x="24" y="3" width="10" height="2" rx="1" fill="#E6EDF7" />
        </motion.g>

        {/* Rotor stalks */}
        <rect x="6" y="5" width="2" height="3" fill="#334366" />
        <rect x="28" y="5" width="2" height="3" fill="#334366" />
        <rect x="7" y="7" width="22" height="2" fill="#334366" />

        {/* Drone Chassis */}
        <rect x="10" y="5" width="16" height="10" rx="2" fill="#E6EDF7" />
        <rect x="11" y="6" width="14" height="8" rx="1" fill="#0F172A" />

        {/* Glowing Visor Eyes */}
        <motion.g
          animate={
            animate
              ? { scaleY: [1, 1, 0.15, 1, 1] }
              : { scaleY: 1 }
          }
          style={{ transformOrigin: "18px 10px" }}
          transition={
            animate
              ? {
                  duration: 3.6,
                  repeat: Infinity,
                  times: [0, 0.88, 0.92, 0.96, 1],
                  delay: blinkDelay,
                }
              : undefined
          }
        >
          <rect x="13" y="9" width="3" height="2" fill="#38BDF8" />
          <rect x="20" y="9" width="3" height="2" fill="#38BDF8" />
        </motion.g>

        {/* Bottom Thruster Glow */}
        <motion.ellipse
          cx="18"
          cy="17.5"
          rx="4.5"
          ry="1.5"
          fill="#38BDF8"
          animate={
            animate
              ? { opacity: [0.4, 0.9, 0.4], scaleX: [0.85, 1.15, 0.85] }
              : { opacity: 0.4, scaleX: 1 }
          }
          style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
          transition={
            animate
              ? { duration: 0.8, repeat: Infinity, ease: "easeInOut" }
              : undefined
          }
        />
      </svg>
    );
  }

  const isWalking = variant === "walker" || variant === "painter";
  const isClimbing = variant === "climb";
  const isPulling = variant === "pull";
  const isHammering = variant === "hammer";
  const isWrenching = variant === "wrench";
  const hasHardHat = isHammering || isWrenching;
  const bodyTilt =
    variant === "painter" && animate
      ? 7
      : isPulling && animate
        ? -8
        : isHammering && animate
          ? 5
          : 0;

  return (
    <svg
      viewBox="0 0 32 32"
      className={`overflow-visible ${className}`}
      aria-hidden="true"
    >
      {/* Soft Contact Shadow */}
      <motion.ellipse
        cx="16"
        cy="29.5"
        rx="7.5"
        ry="1.8"
        fill="#000000"
        opacity={0.55}
        animate={
          animate && isWalking
            ? { scaleX: [1, 0.84, 1], opacity: [0.55, 0.35, 0.55] }
            : { scaleX: 1, opacity: 0.55 }
        }
        style={{ transformOrigin: "16px 29.5px" }}
        transition={
          animate
            ? { duration: 0.46, repeat: Infinity, ease: "easeInOut" }
            : undefined
        }
      />

      {/* Left & Right Articulated Legs */}
      <motion.g
        style={{ transformOrigin: "13px 23px" }}
        animate={
          animate && isWalking
            ? { rotate: [-18, 18, -18], y: [0, -1, 0] }
            : animate && isClimbing
              ? { y: [0, -2.5, 0] }
              : { rotate: 0, y: 0 }
        }
        transition={
          animate
            ? { duration: 0.46, repeat: Infinity, ease: "easeInOut" }
            : undefined
        }
      >
        <rect x="11.5" y="23" width="3" height="5.5" rx="1" fill="#E6EDF7" />
        <rect x="11" y="27" width="4" height="1.5" rx="0.5" fill="#38BDF8" />
      </motion.g>

      <motion.g
        style={{ transformOrigin: "19px 23px" }}
        animate={
          animate && isWalking
            ? { rotate: [18, -18, 18], y: [-1, 0, -1] }
            : animate && isClimbing
              ? { y: [-2.5, 0, -2.5] }
              : { rotate: 0, y: 0 }
        }
        transition={
          animate
            ? { duration: 0.46, repeat: Infinity, ease: "easeInOut" }
            : undefined
        }
      >
        <rect x="17.5" y="23" width="3" height="5.5" rx="1" fill="#9AA8C2" />
        <rect x="17" y="27" width="4" height="1.5" rx="0.5" fill="#38BDF8" />
      </motion.g>

      {/* Upper Body Group (Breathing + Tilt) */}
      <motion.g
        style={{ transformOrigin: "16px 22px" }}
        animate={
          animate
            ? {
                y: isWalking ? [0, -1.2, 0] : [0, -0.8, 0],
                rotate: bodyTilt,
              }
            : { y: 0, rotate: 0 }
        }
        transition={
          animate
            ? {
                y: {
                  duration: isWalking ? 0.46 : 2.1,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: blinkDelay * 0.4,
                },
                rotate: { duration: 0.25, ease: "easeOut" },
              }
            : undefined
        }
      >
        {/* Back Arm */}
        <motion.g
          style={{ transformOrigin: "10px 17px" }}
          animate={
            animate && isWalking
              ? { rotate: [20, -20, 20] }
              : animate && isClimbing
                ? { rotate: [-35, 15, -35] }
                : animate && isPulling
                  ? { rotate: [25, 10, 25] }
                  : { rotate: 0 }
          }
          transition={
            animate
              ? { duration: 0.46, repeat: Infinity, ease: "easeInOut" }
              : undefined
          }
        >
          <rect x="8" y="16" width="2.5" height="6" rx="1" fill="#9AA8C2" />
        </motion.g>

        {/* Torso */}
        <rect x="10.5" y="15.5" width="11" height="8" rx="1.5" fill="#334366" />
        <rect x="13" y="17.5" width="6" height="3.5" rx="0.5" fill="#0F172A" />
        <rect x="14.5" y="18.5" width="3" height="1.5" fill="#38BDF8" />

        {/* Hard Hat for construction bots or Antenna for others */}
        {hasHardHat ? (
          <g>
            <rect x="7" y="2.5" width="18" height="2.5" rx="1" fill="#FBBF24" />
            <rect x="9.5" y="1" width="13" height="2" rx="1" fill="#F59E0B" />
          </g>
        ) : (
          <>
            <rect x="15.2" y="2" width="1.6" height="3" fill="#9AA8C2" />
            <motion.circle
              cx="16"
              cy="2"
              r="1.5"
              fill={variant === "painter" ? "#38BDF8" : "#FBBF24"}
              animate={animate ? { opacity: [0.65, 1, 0.65] } : { opacity: 0.85 }}
              transition={
                animate
                  ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
                  : undefined
              }
            />
          </>
        )}

        {/* Head & Glowing Visor */}
        <rect x="8" y="4.5" width="16" height="10.5" rx="2" fill="#E6EDF7" />
        <rect x="9.5" y="6" width="13" height="7.5" rx="1" fill="#090C14" />

        {/* Expressive Eyes with Irregular Blink */}
        <motion.g
          style={{ transformOrigin: "16px 9.5px" }}
          animate={
            animate
              ? {
                  scaleY: [1, 1, 0.12, 1, 1],
                  x: variant === "painter" ? [0, 1, 0] : [0, 0, 0],
                }
              : { scaleY: 1, x: 0 }
          }
          transition={
            animate
              ? {
                  scaleY: {
                    duration: 3.4,
                    repeat: Infinity,
                    times: [0, 0.86, 0.91, 0.96, 1],
                    delay: blinkDelay,
                  },
                  x: { duration: 1.4, repeat: Infinity, ease: "easeInOut" },
                }
              : undefined
          }
        >
          <rect
            x="11.5"
            y="8.5"
            width="2.5"
            height={variant === "painter" || isPulling ? 2 : 2.5}
            rx="0.5"
            fill="#38BDF8"
          />
          <rect
            x="18"
            y="8.5"
            width="2.5"
            height={variant === "painter" || isPulling ? 2 : 2.5}
            rx="0.5"
            fill="#38BDF8"
          />
        </motion.g>

        {/* Front Arm (Brush, Hammer, Wrench, or Claw) */}
        <motion.g
          style={{ transformBox: "fill-box", transformOrigin: "0% 20%" }}
          animate={
            animate && variant === "painter"
              ? { rotate: [-26, 14, -26] }
              : animate && isHammering
                ? { rotate: [-42, 22, -42] }
                : animate && isWrenching
                  ? { rotate: [-15, 25, -15] }
                  : animate && isWalking
                    ? { rotate: [-20, 20, -20] }
                    : animate && isClimbing
                      ? { rotate: [15, -35, 15] }
                      : animate && isPulling
                        ? { rotate: [-35, -18, -35] }
                        : { rotate: [0, -5, 0] }
          }
          transition={
            animate
              ? {
                  duration:
                    variant === "painter"
                      ? 0.55
                      : isHammering
                        ? 0.65
                        : isWrenching
                          ? 0.9
                          : isWalking || isClimbing
                            ? 0.46
                            : 2.1,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : undefined
          }
        >
          <rect x="21.5" y="16" width="2.5" height="5.5" rx="1" fill="#E6EDF7" />
          {variant === "painter" && (
            <>
              <rect x="23" y="19" width="4" height="1.6" fill="#9AA8C2" />
              <rect x="26.5" y="18" width="2.5" height="3.5" rx="0.5" fill="#38BDF8" />
            </>
          )}
          {isHammering && (
            <>
              <rect x="23" y="17.5" width="5" height="1.6" fill="#9AA8C2" />
              <rect x="26.5" y="15" width="3" height="5" rx="0.5" fill="#FBBF24" />
            </>
          )}
          {isWrenching && (
            <>
              <rect x="23" y="18" width="4.5" height="1.6" fill="#38BDF8" />
              <rect x="27" y="17" width="2" height="3.5" rx="0.5" fill="#E6EDF7" />
            </>
          )}
        </motion.g>
      </motion.g>
    </svg>
  );
}
