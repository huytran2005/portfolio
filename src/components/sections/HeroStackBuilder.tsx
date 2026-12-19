"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { useLanguage } from "@/hooks/useLanguage";
import { usePixelTransition } from "@/components/transitions/PixelTransitionProvider";
import { HeroJetpackBot } from "@/components/primitives/HeroJetpackBot";
import { TechIcon } from "@/components/primitives/TechIcon";

const STACK_TOKEN_LINES = [
  [
    { label: "HTML5", trailing: "," },
    { label: "CSS3", trailing: "," },
  ],
  [
    { label: "JavaScript", trailing: "," },
    { label: "TypeScript", trailing: "," },
  ],
  [
    { label: "React", trailing: "," },
    { label: "Node.js", trailing: "," },
  ],
  [
    { label: "Git & GitHub", trailing: "," },
    { label: "Figma", trailing: "" },
  ],
] as const;

/**
 * Restored minimalist `{ // full-stack ... }` block with a Cyber Tractor-Beam Bot
 * pulling each skill row smoothly into place, then landing directly onto the `}` brace.
 */
export function HeroStackBuilder() {
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();
  const { isHeroReady } = usePixelTransition();
  const { locale } = useLanguage();
  const isVi = locale === "vi";

  const motionOn = fxEnabled && !prefersReducedMotion;
  const [placedCount, setPlacedCount] = useState<number>(STACK_TOKEN_LINES.length);

  useEffect(() => {
    if (!motionOn || !isHeroReady) return;

    let timer = 0;
    const step = (count: number) => {
      setPlacedCount(count);
      const next = count >= STACK_TOKEN_LINES.length ? 0 : count + 1;
      const delay = count >= STACK_TOKEN_LINES.length ? 2800 : 540;
      timer = window.setTimeout(() => step(next), delay);
    };

    const startId = window.requestAnimationFrame(() => setPlacedCount(0));
    timer = window.setTimeout(() => step(1), 360);
    return () => {
      window.cancelAnimationFrame(startId);
      window.clearTimeout(timer);
    };
  }, [motionOn, isHeroReady]);

  const activeCount = motionOn && isHeroReady ? placedCount : STACK_TOKEN_LINES.length;
  const isPulling = motionOn && isHeroReady && activeCount < STACK_TOKEN_LINES.length;
  const activeRow = Math.min(activeCount, STACK_TOKEN_LINES.length - 1);

  return (
    <div className="relative w-full max-w-[380px] font-mono text-sm leading-relaxed">
      <div className="text-2xl font-bold text-[#38BDF8]" aria-hidden="true">
        {"{"}
      </div>

      <div className="my-4 space-y-2.5 pl-6 text-[#E6EDF7]">
        <div className="text-xs text-[#7B89A6]">
          {isVi ? "// fullstack" : "// full-stack"}
        </div>

        {STACK_TOKEN_LINES.map((tokens, idx) => {
          const isPlaced = idx < activeCount;
          const isRowBeingPulled = isPulling && idx === activeRow;

          return (
            <div
              key={tokens.map((t) => t.label).join("-")}
              className="relative flex items-center justify-between gap-3"
            >
              <motion.span
                initial={false}
                animate={{
                  x: isPlaced ? 0 : 32,
                  opacity: isPlaced ? 1 : 0.14,
                }}
                transition={
                  motionOn
                    ? { type: "spring", stiffness: 280, damping: 24 }
                    : { duration: 0 }
                }
                className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1"
              >
                {tokens.map((token) => (
                  <span
                    key={token.label}
                    className="group inline-flex cursor-default items-center gap-1.5"
                  >
                    <TechIcon
                      name={token.label}
                      size={12}
                      hoverBrandColor
                      maxIcons={1}
                      className="text-[#7B89A6] opacity-80 group-hover:opacity-100"
                    />
                    <span>
                      {token.label}
                      {token.trailing}
                    </span>
                  </span>
                ))}
              </motion.span>

              {/* Tractor-Beam Cyber Bot pulling the active row */}
              {isRowBeingPulled && (
                <div className="pointer-events-none flex shrink-0 items-center gap-1">
                  <motion.div
                    aria-hidden="true"
                    initial={{ scaleX: 0.4, opacity: 0.4 }}
                    animate={{ scaleX: [0.7, 1.1, 0.7], opacity: [0.5, 0.9, 0.5] }}
                    transition={{ duration: 0.35, repeat: Infinity }}
                    className="h-2.5 w-6 bg-gradient-to-l from-[#38BDF8]/70 to-transparent"
                  />
                  <HeroJetpackBot
                    flying
                    tiltDeg={-9}
                    facing={-1}
                    interactive={false}
                    className="h-8 w-8"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Closing brace with Bot perched cleanly right on top of `}` when resting */}
      <div className="relative flex items-end justify-between pr-2 pt-3">
        <div className="relative inline-flex flex-col items-center">
          {!isPulling && (
            <motion.div
              initial={motionOn ? { y: -12, opacity: 0 } : false}
              animate={{ y: 2, opacity: 1 }}
              transition={
                motionOn
                  ? { type: "spring", stiffness: 300, damping: 20 }
                  : { duration: 0 }
              }
              className="-mb-1.5"
            >
              <HeroJetpackBot
                flying={false}
                tiltDeg={0}
                facing={-1}
                interactive
                blinkDelay={1.1}
                className="h-9 w-9"
              />
            </motion.div>
          )}
          <span className="text-2xl font-bold text-[#38BDF8]" aria-hidden="true">
            {"}"}
          </span>
        </div>
      </div>
    </div>
  );
}
