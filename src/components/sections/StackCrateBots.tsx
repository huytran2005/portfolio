"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { SPRING_SNAPPY } from "@/lib/motion";

interface StackMiniBotProps {
  facing?: "left" | "right";
  mood?: "normal" | "happy" | "blink";
  climbing?: boolean;
  scanning?: boolean;
  accentColor?: string;
  showShadow?: boolean;
  className?: string;
}

/**
 * Shared 11x12 pixel bot sprite matching HeroPainterTitle palette
 * (`#dfe5f1`, `#8f9bb3`, `#151a24`, `#38BDF8`) with anti-seam `1.02` rects.
 */
export function StackMiniBot({
  facing = "right",
  mood = "normal",
  climbing = false,
  scanning = false,
  accentColor = "#38BDF8",
  showShadow = true,
  className = "h-8 w-7",
}: StackMiniBotProps) {
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();
  const motionOn = fxEnabled && !prefersReducedMotion;

  return (
    <div
      className={`relative inline-flex flex-col items-center select-none ${className}`}
      style={{ transform: facing === "left" ? "scaleX(-1)" : undefined }}
    >
      <motion.svg
        viewBox="0 0 11 12"
        shapeRendering="crispEdges"
        className="pixelated h-full w-full overflow-visible"
        animate={
          motionOn && climbing
            ? { y: [0, -1.5, 0] }
            : { y: 0 }
        }
        transition={
          motionOn && climbing
            ? { duration: 0.28, repeat: Infinity, ease: "easeInOut" }
            : undefined
        }
        aria-hidden="true"
      >
        {/* Antenna */}
        <rect
          x="5"
          y="0"
          width="1.02"
          height="1.02"
          fill={climbing || scanning ? "#7DD3FC" : accentColor}
        />
        <rect x="5" y="1" width="1.02" height="1.02" fill="#8f9bb3" />

        {/* Head shell */}
        <rect x="2" y="2" width="7.02" height="1.02" fill="#dfe5f1" />
        <rect x="1" y="3" width="1.02" height="3.02" fill="#dfe5f1" />
        <rect x="9" y="3" width="1.02" height="3.02" fill="#dfe5f1" />
        <rect x="2" y="6" width="7.02" height="1.02" fill="#dfe5f1" />

        {/* Visor */}
        <rect x="2" y="3" width="7.02" height="3.02" fill="#151a24" />

        {/* Eyes */}
        {mood === "happy" ? (
          <>
            <rect x="3" y="3" width="1.02" height="1.02" fill={accentColor} />
            <rect x="7" y="3" width="1.02" height="1.02" fill={accentColor} />
            <rect x="2" y="4" width="1.02" height="1.02" fill={accentColor} />
            <rect x="4" y="4" width="1.02" height="1.02" fill={accentColor} />
            <rect x="6" y="4" width="1.02" height="1.02" fill={accentColor} />
            <rect x="8" y="4" width="1.02" height="1.02" fill={accentColor} />
          </>
        ) : mood === "blink" ? (
          <>
            <rect x="2" y="4" width="2.02" height="1.02" fill={accentColor} />
            <rect x="7" y="4" width="2.02" height="1.02" fill={accentColor} />
          </>
        ) : (
          <>
            <rect x="3" y="3.5" width="1.5" height="2" fill={accentColor} />
            <rect x="6.5" y="3.5" width="1.5" height="2" fill={accentColor} />
          </>
        )}

        {/* Neck */}
        <rect x="3" y="7" width="5.02" height="1.02" fill="#8f9bb3" />

        {/* Torso & Arms */}
        <motion.g
          animate={
            motionOn && climbing ? { y: [-0.8, 0.4, -0.8] } : { y: 0 }
          }
          transition={
            motionOn && climbing
              ? { duration: 0.28, repeat: Infinity, ease: "easeInOut" }
              : undefined
          }
        >
          <rect x="1" y="8" width="1.02" height="2.02" fill="#8f9bb3" />
          <rect x="9" y="8" width="1.02" height="2.02" fill="#8f9bb3" />
        </motion.g>
        <rect x="2" y="8" width="7.02" height="1.02" fill="#dfe5f1" />
        <rect x="5" y="8" width="1.02" height="1.02" fill={accentColor} />
        <rect x="3" y="9" width="5.02" height="1.02" fill="#dfe5f1" />

        {/* Legs */}
        {motionOn && climbing ? (
          <motion.g
            animate={{ y: [0, -1, 0] }}
            transition={{ duration: 0.28, repeat: Infinity, ease: "easeInOut" }}
          >
            <rect x="3" y="10" width="1.02" height="1.02" fill="#dfe5f1" />
            <rect x="2" y="10" width="2.02" height="1.02" fill="#8f9bb3" />
            <rect x="7" y="10" width="1.02" height="1.02" fill="#dfe5f1" />
            <rect x="7" y="11" width="2.02" height="1.02" fill="#8f9bb3" />
          </motion.g>
        ) : (
          <>
            <rect x="3" y="10" width="1.02" height="1.02" fill="#dfe5f1" />
            <rect x="2" y="11" width="2.02" height="1.02" fill="#8f9bb3" />
            <rect x="7" y="10" width="1.02" height="1.02" fill="#dfe5f1" />
            <rect x="7" y="11" width="2.02" height="1.02" fill="#8f9bb3" />
          </>
        )}
      </motion.svg>

      {showShadow && (
        <span
          aria-hidden="true"
          className="mt-[1px] block h-[2px] w-6 bg-black/70"
        />
      )}
    </div>
  );
}

const SHELF_TOP_PCT = [10, 46, 80] as const;

/**
 * Bot 1: Warehouse Inspector Bot climbing the right ladder of `SUPPLY_RACK`.
 * Reacts immediately to user crate selection, scans with a thin cyan beam,
 * and gently patrols shelves when idle (paused when off-screen or FX off).
 */
export function WarehouseInspectorBot({
  activeShelfIndex,
  selectionSignal,
  isInView,
}: {
  activeShelfIndex: number;
  selectionSignal: number;
  isInView: boolean;
}) {
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();
  const motionOn = fxEnabled && !prefersReducedMotion;

  const [patrolShelf, setPatrolShelf] = useState<number>(activeShelfIndex);
  const [isClimbing, setIsClimbing] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  // Move to clicked shelf immediately & trigger scan
  useEffect(() => {
    if (!motionOn || selectionSignal === 0) return;

    const startId = window.requestAnimationFrame(() => {
      setPatrolShelf(activeShelfIndex);
      setIsClimbing(true);
      setIsScanning(false);
    });

    const climbDone = window.setTimeout(() => {
      setIsClimbing(false);
      setIsScanning(true);
    }, 420);

    const scanDone = window.setTimeout(() => {
      setIsScanning(false);
    }, 1050);

    return () => {
      window.cancelAnimationFrame(startId);
      window.clearTimeout(climbDone);
      window.clearTimeout(scanDone);
    };
  }, [activeShelfIndex, selectionSignal, motionOn]);

  // Idle autonomous patrol across the 3 shelf levels when in view
  useEffect(() => {
    if (!motionOn || !isInView) return;

    let alive = true;
    const timers: number[] = [];

    const startPatrol = () => {
      if (!alive) return;
      setPatrolShelf((prev) => (prev + 1) % 3);
      setIsClimbing(true);
      setIsScanning(false);

      timers.push(
        window.setTimeout(() => {
          if (!alive) return;
          setIsClimbing(false);
          setIsScanning(true);
          timers.push(
            window.setTimeout(() => {
              if (!alive) return;
              setIsScanning(false);
              timers.push(window.setTimeout(startPatrol, 3200));
            }, 620)
          );
        }, 440)
      );
    };

    const initialIdle = window.setTimeout(startPatrol, 4500);
    return () => {
      alive = false;
      window.clearTimeout(initialIdle);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [motionOn, isInView, selectionSignal]);

  const targetShelf = motionOn ? patrolShelf : activeShelfIndex;
  const topPct = SHELF_TOP_PCT[targetShelf] ?? SHELF_TOP_PCT[0];

  return (
    <motion.div
      aria-hidden="true"
      initial={false}
      animate={{ top: `${topPct}%` }}
      transition={
        motionOn
          ? { type: "spring", stiffness: 210, damping: 24 }
          : { duration: 0 }
      }
      className="pointer-events-none absolute left-1/2 -translate-x-1/2"
    >
      <div className="relative flex items-center">
        {/* Hologram scan beam & OK pill pointing left toward crates */}
        <AnimatePresence>
          {motionOn && isScanning && (
            <motion.div
              initial={{ opacity: 0, scaleX: 0.3 }}
              animate={{ opacity: 1, scaleX: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              style={{ transformOrigin: "right center" }}
              className="absolute right-full mr-1 flex items-center gap-1"
            >
              <span className="border border-[#38BDF8] bg-[#0B1120] px-1 py-0.5 font-mono text-[8px] font-bold text-[#38BDF8]">
                OK
              </span>
              <span className="h-[2px] w-7 bg-gradient-to-l from-[#38BDF8] to-transparent shadow-[0_0_6px_#38BDF8]" />
            </motion.div>
          )}
        </AnimatePresence>

        <StackMiniBot
          facing="left"
          climbing={motionOn && isClimbing}
          scanning={motionOn && isScanning}
          mood={isScanning ? "happy" : "normal"}
          showShadow={false}
          className="h-7 w-6"
        />
      </div>
    </motion.div>
  );
}

const CHAT_PAIRS = [
  { vi: "Chào!", en: "Hey!" },
  { vi: "Code ổn ko?", en: "Clean UI!" },
  { vi: "Fix bug đê", en: "Shipping..." },
  { vi: "Ngon lành!", en: "LGTM ✓" },
] as const;

/**
 * Bots 2 & 3: Bilingual Chatting Bots grounded directly on the horizontal line
 * above `LANGUAGES`, facing each other with pixel speech bubbles.
 */
export function BilingualChatBots({
  hoveredLang,
  isInView,
}: {
  hoveredLang: "vi" | "en" | null;
  isInView: boolean;
}) {
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();
  const motionOn = fxEnabled && !prefersReducedMotion;

  const [speaker, setSpeaker] = useState<"vi" | "en" | null>(null);
  const [pairIdx, setPairIdx] = useState(0);
  const [jumpTick, setJumpTick] = useState(0);
  const [blinkLeft, setBlinkLeft] = useState(false);
  const [blinkRight, setBlinkRight] = useState(false);

  // Automatic bilingual conversation loop every ~2.8s when in view
  useEffect(() => {
    if (!motionOn || !isInView || hoveredLang) return;

    let alive = true;
    const timers: number[] = [];

    const runChat = (side: "vi" | "en", idx: number) => {
      if (!alive) return;
      setSpeaker(side);
      setPairIdx(idx);

      timers.push(
        window.setTimeout(() => {
          if (!alive) return;
          setSpeaker(null);

          const nextSide = side === "vi" ? "en" : "vi";
          const nextIdx =
            nextSide === "vi" ? (idx + 1) % CHAT_PAIRS.length : idx;
          const pauseMs = side === "vi" ? 650 : 2100;

          timers.push(
            window.setTimeout(() => runChat(nextSide, nextIdx), pauseMs)
          );
        }, 1650)
      );
    };

    const startTimer = window.setTimeout(() => runChat("vi", 0), 700);
    return () => {
      alive = false;
      window.clearTimeout(startTimer);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [motionOn, isInView, hoveredLang]);

  // Desynchronized natural blink for listening bot
  useEffect(() => {
    if (!motionOn || !isInView) return;
    const t1 = window.setInterval(() => {
      setBlinkLeft(true);
      window.setTimeout(() => setBlinkLeft(false), 140);
    }, 3400);
    const t2 = window.setInterval(() => {
      setBlinkRight(true);
      window.setTimeout(() => setBlinkRight(false), 140);
    }, 4300);
    return () => {
      window.clearInterval(t1);
      window.clearInterval(t2);
    };
  }, [motionOn, isInView]);

  const activeSpeaker = motionOn ? (hoveredLang ?? speaker) : null;
  const leftText =
    hoveredLang === "vi" ? "Xin chào!" : CHAT_PAIRS[pairIdx].vi;
  const rightText =
    hoveredLang === "en" ? "Hello there!" : CHAT_PAIRS[pairIdx].en;

  return (
    <div className="mb-6 flex items-end justify-center gap-8 border-b border-[#243049] pt-10 pb-0">
      {/* Left Bot (Vietnamese) standing grounded on the border line */}
      <div className="relative flex flex-col items-center">
        <AnimatePresence>
          {activeSpeaker === "vi" && (
            <motion.div
              key={`vi-${leftText}`}
              initial={{ opacity: 0, scale: 0.85, y: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 2 }}
              transition={SPRING_SNAPPY}
              className="pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap border border-[#38BDF8]/55 bg-[#0B1120] px-2 py-0.5 font-mono text-[10px] text-[#E6EDF7] shadow-[0_4px_12px_rgba(0,0,0,0.65)]"
            >
              {leftText}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={() => {
            if (motionOn) setJumpTick((n) => n + 1);
          }}
          aria-label="Vietnamese language bot"
          animate={
            motionOn && (hoveredLang === "vi" || jumpTick > 0)
              ? { y: [0, -7, 0] }
              : motionOn && activeSpeaker === "vi"
                ? { y: [0, -2, 0] }
                : { y: 0 }
          }
          key={`l-${jumpTick}-${hoveredLang === "vi" ? "h" : "n"}`}
          transition={{ duration: 0.36, ease: "easeOut" }}
          className="cursor-pointer focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
        >
          <StackMiniBot
            facing="right"
            mood={
              activeSpeaker === "vi" || jumpTick > 0
                ? "happy"
                : blinkLeft
                  ? "blink"
                  : "normal"
            }
            accentColor="#38BDF8"
            className="h-9 w-8"
          />
        </motion.button>
      </div>

      {/* Right Bot (English) standing grounded facing left */}
      <div className="relative flex flex-col items-center">
        <AnimatePresence>
          {activeSpeaker === "en" && (
            <motion.div
              key={`en-${rightText}`}
              initial={{ opacity: 0, scale: 0.85, y: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 2 }}
              transition={SPRING_SNAPPY}
              className="pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap border border-[#38BDF8]/55 bg-[#0B1120] px-2 py-0.5 font-mono text-[10px] text-[#E6EDF7] shadow-[0_4px_12px_rgba(0,0,0,0.65)]"
            >
              {rightText}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={() => {
            if (motionOn) setJumpTick((n) => n + 1);
          }}
          aria-label="English language bot"
          animate={
            motionOn && (hoveredLang === "en" || jumpTick > 0)
              ? { y: [0, -7, 0] }
              : motionOn && activeSpeaker === "en"
                ? { y: [0, -2, 0] }
                : { y: 0 }
          }
          key={`r-${jumpTick}-${hoveredLang === "en" ? "h" : "n"}`}
          transition={{ duration: 0.36, ease: "easeOut" }}
          className="cursor-pointer focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
        >
          <StackMiniBot
            facing="left"
            mood={
              activeSpeaker === "en" || jumpTick > 0
                ? "happy"
                : blinkRight
                  ? "blink"
                  : "normal"
            }
            accentColor="#60A5FA"
            className="h-9 w-8"
          />
        </motion.button>
      </div>
    </div>
  );
}
