"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { usePixelTransition } from "@/components/transitions/PixelTransitionProvider";

interface HeroPainterTitleProps {
  line1: string;
  line2: string;
  accentColor?: string;
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/**
 * Hero display heading (`Tran Gia` / `Huy.`) with a 11x12 happy-eyed (`^ ^`)
 * Painter Bot pushing a full-height paint roller synchronized 1:1 with a CSS
 * `clip-path` reveal at 60fps (zero per-frame React state updates).
 */
export function HeroPainterTitle({
  line1,
  line2,
  accentColor = "#38BDF8",
}: HeroPainterTitleProps) {
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();
  const { isHeroReady } = usePixelTransition();
  const motionOn = fxEnabled && !prefersReducedMotion;

  const wordWrapRef = useRef<HTMLSpanElement | null>(null);
  const painterRef = useRef<HTMLSpanElement | null>(null);
  const legLeftStandRef = useRef<SVGGElement | null>(null);
  const legRightStandRef = useRef<SVGGElement | null>(null);
  const legLeftLiftRef = useRef<SVGGElement | null>(null);
  const legRightLiftRef = useRef<SVGGElement | null>(null);
  const rollerStripeRef = useRef<SVGGElement | null>(null);

  const rafRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);
  const hasPlayedInitialRef = useRef(false);
  const textSizeRef = useRef<{ width: number; height: number }>({
    width: 190,
    height: 69,
  });

  const [rollerHeight, setRollerHeight] = useState<number>(69);

  // Measure actual text bounds so the roller always covers the full height of `Huy.`
  useEffect(() => {
    const el = wordWrapRef.current;
    if (!el || typeof window === "undefined") return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(80, Math.round(rect.width));
      const h = Math.max(40, Math.round(rect.height * 0.92));
      textSizeRef.current = { width: w, height: h };
      setRollerHeight(h);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const setWalkStep = useCallback((step: 0 | 1 | 2) => {
    // 0: stand, 1: lift left foot, 2: lift right foot
    const showLeftStand = step !== 1 ? "1" : "0";
    const showRightStand = step !== 2 ? "1" : "0";
    const showLeftLift = step === 1 ? "1" : "0";
    const showRightLift = step === 2 ? "1" : "0";

    legLeftStandRef.current?.setAttribute("opacity", showLeftStand);
    legRightStandRef.current?.setAttribute("opacity", showRightStand);
    legLeftLiftRef.current?.setAttribute("opacity", showLeftLift);
    legRightLiftRef.current?.setAttribute("opacity", showRightLift);
  }, []);

  const runPaintPass = useCallback(() => {
    const wordEl = wordWrapRef.current;
    const painterEl = painterRef.current;
    if (!wordEl || !painterEl || !motionOn) return;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    isAnimatingRef.current = true;
    const fadeInMs = 180;
    const rollMs = 1320;
    const fadeOutMs = 220;
    const totalMs = fadeInMs + rollMs + fadeOutMs;

    const { width: textW } = textSizeRef.current;
    const endReveal = textW + 16;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;

      if (elapsed >= totalMs) {
        wordEl.style.setProperty("--paint-x", `${endReveal + 12}px`);
        painterEl.style.opacity = "0";
        setWalkStep(0);
        isAnimatingRef.current = false;
        rafRef.current = null;
        return;
      }

      let revealX = 0;
      let opacity = 1;
      let stepPhase: 0 | 1 | 2 = 0;
      let walkBob = 0;

      if (elapsed < fadeInMs) {
        // Phase 1: Fade in cleanly at left edge
        const t = elapsed / fadeInMs;
        opacity = t;
        revealX = 0;
      } else if (elapsed < fadeInMs + rollMs) {
        // Phase 2: Roll across `Huy.`
        const t = (elapsed - fadeInMs) / rollMs;
        revealX = easeInOutQuad(t) * endReveal;
        opacity = 1;

        const cycle = Math.floor(revealX / 12) % 2;
        stepPhase = cycle === 0 ? 1 : 2;
        walkBob = cycle === 0 ? 1.5 : 0;

        // Subtle vertical roller stripe rotation synced to distance
        if (rollerStripeRef.current) {
          const stripeShift = Math.round((revealX * 0.6) % 12);
          rollerStripeRef.current.setAttribute(
            "transform",
            `translate(0, ${stripeShift})`
          );
        }
      } else {
        // Phase 3: Roll slightly past `.` and fade out smoothly
        const t = (elapsed - fadeInMs - rollMs) / fadeOutMs;
        revealX = endReveal + t * 12;
        opacity = Math.max(0, 1 - t);
        stepPhase = 0;
      }

      const botX = revealX - 56;
      const botY = -36 + walkBob;

      wordEl.style.setProperty("--paint-x", `${revealX.toFixed(1)}px`);
      painterEl.style.opacity = opacity.toFixed(3);
      painterEl.style.transform = `translate3d(${botX.toFixed(1)}px, ${botY.toFixed(1)}px, 0)`;
      setWalkStep(stepPhase);

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [motionOn, setWalkStep]);

  // Trigger initial paint pass once Hero curtain reveal completes
  useEffect(() => {
    const wordEl = wordWrapRef.current;
    const painterEl = painterRef.current;
    if (!wordEl || !painterEl) return;

    if (!motionOn) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      wordEl.style.setProperty("--paint-x", "120%");
      painterEl.style.opacity = "0";
      isAnimatingRef.current = false;
      return;
    }

    if (!isHeroReady) {
      wordEl.style.setProperty("--paint-x", "0px");
      painterEl.style.opacity = "0";
      return;
    }

    if (!hasPlayedInitialRef.current) {
      hasPlayedInitialRef.current = true;
      const id = window.requestAnimationFrame(() => runPaintPass());
      return () => window.cancelAnimationFrame(id);
    }
  }, [motionOn, isHeroReady, runPaintPass]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleHoverReplay = () => {
    if (!motionOn || isAnimatingRef.current) return;
    runPaintPass();
  };

  return (
    <h1 className="relative text-[clamp(44px,6.2vw,84px)] leading-[0.98] font-bold tracking-[-0.035em] text-[#E6EDF7]">
      <span className="block">{line1}</span>

      <span
        ref={wordWrapRef}
        onMouseEnter={handleHoverReplay}
        style={{ "--paint-x": motionOn ? "0px" : "120%" } as React.CSSProperties}
        className="relative mt-2 inline-block"
      >
        {/* Unpainted base text */}
        <span className="text-[#334366] select-none" aria-hidden="true">
          {line2}
        </span>

        {/* Layered painted text synchronized 1:1 with roller center */}
        <span
          aria-hidden={!motionOn ? undefined : true}
          style={{
            color: accentColor,
            clipPath: "inset(0 calc(100% - var(--paint-x, 0px)) 0 0)",
          }}
          className="pointer-events-none absolute inset-0 whitespace-nowrap"
        >
          {line2}
        </span>
        <span className="sr-only">{line2}</span>

        {/* 11x12 Painter Bot + Full-Height Paint Roller */}
        <span
          ref={painterRef}
          aria-hidden="true"
          style={{ opacity: 0, transform: "translate3d(-56px, -36px, 0)" }}
          className="pointer-events-none absolute top-0 left-0 z-20 will-change-transform"
        >
          {/* 11x12 Bot Sprite (44x48px) */}
          <svg
            width="44"
            height="48"
            viewBox="0 0 11 12"
            shapeRendering="crispEdges"
            className="pixelated block"
          >
            {/* Antenna */}
            <rect x="5" y="0" width="1.02" height="1.02" fill={accentColor} />
            <rect x="5" y="1" width="1.02" height="1.02" fill="#8f9bb3" />

            {/* Head shell */}
            <rect x="2" y="2" width="7.02" height="1.02" fill="#dfe5f1" />
            <rect x="1" y="3" width="1.02" height="3.02" fill="#dfe5f1" />
            <rect x="9" y="3" width="1.02" height="3.02" fill="#dfe5f1" />
            <rect x="2" y="6" width="7.02" height="1.02" fill="#dfe5f1" />

            {/* Visor */}
            <rect x="2" y="3" width="7.02" height="3.02" fill="#151a24" />

            {/* Happy eyes (^ ^) */}
            <rect x="3" y="3" width="1.02" height="1.02" fill={accentColor} />
            <rect x="7" y="3" width="1.02" height="1.02" fill={accentColor} />
            <rect x="2" y="4" width="1.02" height="1.02" fill={accentColor} />
            <rect x="4" y="4" width="1.02" height="1.02" fill={accentColor} />
            <rect x="6" y="4" width="1.02" height="1.02" fill={accentColor} />
            <rect x="8" y="4" width="1.02" height="1.02" fill={accentColor} />

            {/* Neck */}
            <rect x="3" y="7" width="5.02" height="1.02" fill="#8f9bb3" />

            {/* Torso & Arms */}
            <rect x="1" y="8" width="1.02" height="2.02" fill="#8f9bb3" />
            <rect x="9" y="8" width="1.02" height="2.02" fill="#8f9bb3" />
            <rect x="2" y="8" width="7.02" height="1.02" fill="#dfe5f1" />
            <rect x="5" y="8" width="1.02" height="1.02" fill={accentColor} />
            <rect x="3" y="9" width="5.02" height="1.02" fill="#dfe5f1" />

            {/* Standing / Walking Legs (toggled via refs without React re-renders) */}
            <g ref={legLeftStandRef} opacity="1">
              <rect x="3" y="10" width="1.02" height="1.02" fill="#dfe5f1" />
              <rect x="2" y="11" width="2.02" height="1.02" fill="#8f9bb3" />
            </g>
            <g ref={legRightStandRef} opacity="1">
              <rect x="7" y="10" width="1.02" height="1.02" fill="#dfe5f1" />
              <rect x="7" y="11" width="2.02" height="1.02" fill="#8f9bb3" />
            </g>
            <g ref={legLeftLiftRef} opacity="0">
              <rect x="2" y="10" width="2.02" height="1.02" fill="#8f9bb3" />
            </g>
            <g ref={legRightLiftRef} opacity="0">
              <rect x="7" y="10" width="2.02" height="1.02" fill="#8f9bb3" />
            </g>
          </svg>

          {/* Paint Roller SVG */}
          <svg
            width="72"
            height={48 + rollerHeight}
            viewBox={`0 0 72 ${48 + rollerHeight}`}
            className="painter-roller pointer-events-none absolute top-0 left-0 overflow-visible"
          >
            <defs>
              <clipPath id="roller-body-clip">
                <rect x="48" y="48" width="16" height={rollerHeight} rx="4" />
              </clipPath>
            </defs>

            {/* Metal handle from bot right hand to roller top */}
            <line
              x1="40"
              y1="30"
              x2="56"
              y2="48"
              stroke="#8f9bb3"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Roller body */}
            <rect
              x="48"
              y="48"
              width="16"
              height={rollerHeight}
              rx="4"
              fill="#f1f2f4"
            />

            {/* Rolling paint texture inside clipped roller */}
            <g clipPath="url(#roller-body-clip)">
              <rect
                x="48"
                y="48"
                width="16"
                height={rollerHeight}
                fill={accentColor}
                opacity="0.22"
              />
              <g ref={rollerStripeRef}>
                {Array.from({ length: Math.ceil(rollerHeight / 12) + 2 }).map(
                  (_, idx) => (
                    <rect
                      key={idx}
                      x="48"
                      y={36 + idx * 12}
                      width="16"
                      height="4"
                      fill={accentColor}
                      opacity="0.32"
                    />
                  )
                )}
              </g>
            </g>

            {/* Right-edge shading */}
            <rect
              x="60"
              y="48"
              width="4"
              height={rollerHeight}
              rx="1"
              fill="#c9d0de"
              opacity="0.5"
            />
          </svg>
        </span>
      </span>

      <span
        aria-hidden="true"
        className="mt-3 block h-1.5 w-28 bg-[#FBBF24] shadow-[4px_0_0_#38BDF8]"
      />
    </h1>
  );
}
