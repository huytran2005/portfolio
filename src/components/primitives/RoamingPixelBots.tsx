"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useAnimationFrame, useMotionValue } from "motion/react";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { PixelBotSprite } from "./PixelBotSprite";

type PatrolState = "walk" | "idle_look";

/**
 * Autonomous bottom-edge patrol bot using a lightweight state machine
 * (accelerate -> cruise -> decelerate -> idle look -> turn) + hover jump reaction.
 */
export function RoamingPixelBots() {
  const { fxEnabled } = useMotionPreference();
  const x = useMotionValue(48);
  const [facing, setFacing] = useState<1 | -1>(1);
  const [patrolState, setPatrolState] = useState<PatrolState>("walk");
  const [startled, setStartled] = useState(false);

  const stateRef = useRef<{
    mode: PatrolState;
    dir: 1 | -1;
    speed: number;
    timerMs: number;
  }>({
    mode: "walk",
    dir: 1,
    speed: 0,
    timerMs: 3600,
  });

  useEffect(() => {
    if (!fxEnabled) return;
    stateRef.current = { mode: "walk", dir: 1, speed: 0, timerMs: 3600 };
  }, [fxEnabled]);

  useAnimationFrame((_, delta) => {
    if (!fxEnabled || typeof window === "undefined") return;
    const dt = Math.min(delta, 48) / 1000;
    const s = stateRef.current;
    s.timerMs -= delta;

    if (s.mode === "walk") {
      // Smooth acceleration up to cruise speed (72 px/s)
      s.speed = Math.min(72, s.speed + 95 * dt);
      let nextX = x.get() + s.speed * s.dir * dt;
      const maxW = Math.max(200, window.innerWidth - 64);

      if (nextX >= maxW || nextX <= 20) {
        nextX = Math.max(20, Math.min(maxW, nextX));
        s.dir = nextX >= maxW ? -1 : 1;
        s.speed = 0;
        s.mode = "idle_look";
        s.timerMs = 1500 + Math.random() * 1400;
        setFacing(s.dir);
        setPatrolState("idle_look");
      } else if (s.timerMs <= 0) {
        s.speed = 0;
        s.mode = "idle_look";
        s.timerMs = 1400 + Math.random() * 1600;
        setPatrolState("idle_look");
      }

      x.set(nextX);
    } else if (s.timerMs <= 0) {
      // Resume walking, occasionally flipping direction
      if (Math.random() < 0.35) {
        s.dir = s.dir === 1 ? -1 : 1;
        setFacing(s.dir);
      }
      s.mode = "walk";
      s.timerMs = 3000 + Math.random() * 3500;
      setPatrolState("walk");
    }
  });

  if (!fxEnabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      <motion.div
        style={{ x }}
        animate={{
          scaleX: facing,
          y: startled ? [0, -10, 0] : 0,
        }}
        transition={{
          scaleX: { type: "spring", stiffness: 300, damping: 22 },
          y: { duration: 0.35, ease: "easeOut" },
        }}
        onMouseEnter={() => {
          setStartled(true);
          window.setTimeout(() => setStartled(false), 400);
        }}
        className="pointer-events-auto absolute bottom-2 left-0 cursor-pointer"
      >
        <PixelBotSprite
          variant={patrolState === "walk" ? "walker" : "idle"}
          className="h-9 w-9 drop-shadow-[0_3px_6px_rgba(0,0,0,0.9)]"
          blinkDelay={0.6}
        />
      </motion.div>
    </div>
  );
}
