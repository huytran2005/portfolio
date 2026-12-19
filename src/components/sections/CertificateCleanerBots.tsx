"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";

interface WaterDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface RappelWindowCleanerProps {
  active: boolean;
  onCycleComplete: () => void;
  accentColor?: string;
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * 60fps Articulated Rappel Window-Cleaner Bot scoped strictly inside `data-cert-glass`.
 * Executes a continuous 6-phase 5.3s timeline (DESCEND -> SWEEP_PASS_1 -> DROP_LANE ->
 * SWEEP_PASS_2 -> GLEAM_CELEBRATE -> RETRACT_EXIT) with zero per-frame React setState.
 */
export function RappelWindowCleaner({
  active,
  onCycleComplete,
  accentColor = "#38BDF8",
}: RappelWindowCleanerProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const botGroupRef = useRef<HTMLDivElement | null>(null);
  const torsoRef = useRef<SVGGElement | null>(null);
  const armRef = useRef<SVGGElement | null>(null);
  const legsRef = useRef<SVGGElement | null>(null);
  const eyesNormalRef = useRef<SVGGElement | null>(null);
  const eyesHappyRef = useRef<SVGGElement | null>(null);
  const ropePathRef = useRef<SVGPathElement | null>(null);

  const mistTopRef = useRef<HTMLDivElement | null>(null);
  const mistBottomRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const sparklesRef = useRef<HTMLDivElement | null>(null);
  const dropCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const onCompleteRef = useRef(onCycleComplete);
  useEffect(() => {
    onCompleteRef.current = onCycleComplete;
  }, [onCycleComplete]);

  useEffect(() => {
    const stage = stageRef.current;
    const botEl = botGroupRef.current;
    const dropCanvas = dropCanvasRef.current;
    if (!stage || !botEl || !dropCanvas || !active) return;

    let rafId = 0;
    let completed = false;
    const drops: WaterDrop[] = [];

    const rect = stage.getBoundingClientRect();
    const stageW = Math.max(220, Math.round(rect.width));
    const stageH = Math.max(150, Math.round(rect.height));

    dropCanvas.width = stageW;
    dropCanvas.height = stageH;
    const dropCtx = dropCanvas.getContext("2d");

    const anchorX = stageW * 0.5;
    const leftX = stageW * 0.14;
    const rightX = stageW * 0.86;
    const lane1Y = stageH * 0.18;
    const lane2Y = stageH * 0.54;
    const exitY = -54;

    // Reset mist layers & sheen cleanly at cycle start
    if (mistTopRef.current) {
      mistTopRef.current.style.opacity = "1";
      mistTopRef.current.style.clipPath = "inset(0 0 0 0)";
    }
    if (mistBottomRef.current) {
      mistBottomRef.current.style.opacity = "1";
      mistBottomRef.current.style.clipPath = "inset(0 0 0 0)";
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = "0";
      sheenRef.current.style.transform = "translateX(-130%) skewX(-12deg)";
    }
    if (sparklesRef.current) {
      sparklesRef.current.style.opacity = "0";
    }

    let prevX = anchorX;
    let prevTime = performance.now();
    const startTime = prevTime;
    const TOTAL_MS = 5300;
    let dropSpawnAccum = 0;

    const tick = (now: number) => {
      const elapsedSec = (now - startTime) / 1000;
      const dt = Math.max(0.001, Math.min(0.04, (now - prevTime) / 1000));
      prevTime = now;

      let x = anchorX;
      let y = exitY;
      let armAngle = -8;
      let isHappy = false;
      let dir = 1;

      if (elapsedSec < 0.75) {
        // 1. DESCEND (0.0s -> 0.75s) with gentle spring overshoot
        const t = elapsedSec / 0.75;
        const backOut = 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2);
        x = anchorX - (anchorX - leftX) * easeInOutSine(t);
        y = exitY + (lane1Y - exitY) * backOut;
        armAngle = -14;
      } else if (elapsedSec < 1.95) {
        // 2. SWEEP_PASS_1 (0.75s -> 1.95s): Left -> Right
        const t = (elapsedSec - 0.75) / 1.2;
        const s = easeInOutSine(t);
        x = leftX + (rightX - leftX) * s;
        y = lane1Y + Math.sin(t * Math.PI * 3) * 1.5;
        dir = 1;
        armAngle = 18;

        // Wipe top mist left-to-right synced with squeegee blade
        if (mistTopRef.current) {
          const wipedPx = Math.max(0, Math.round(x + 6));
          mistTopRef.current.style.clipPath = `inset(0 0 0 ${wipedPx}px)`;
        }

        dropSpawnAccum += dt;
        if (dropSpawnAccum > 0.16) {
          dropSpawnAccum = 0;
          drops.push({
            x: x + 6,
            y: y + 26,
            vx: -10 + Math.random() * 14,
            vy: 28 + Math.random() * 24,
            life: 0,
            maxLife: 0.45,
          });
        }
      } else if (elapsedSec < 2.35) {
        // 3. DROP_LANE (1.95s -> 2.35s): Lower to bottom lane
        const t = (elapsedSec - 1.95) / 0.4;
        const s = easeInOutSine(t);
        x = rightX;
        y = lane1Y + (lane2Y - lane1Y) * s;
        dir = -1;
        armAngle = -12;
        if (mistTopRef.current) mistTopRef.current.style.opacity = "0";
      } else if (elapsedSec < 3.55) {
        // 4. SWEEP_PASS_2 (2.35s -> 3.55s): Right -> Left
        const t = (elapsedSec - 2.35) / 1.2;
        const s = easeInOutSine(t);
        x = rightX - (rightX - leftX) * s;
        y = lane2Y + Math.sin(t * Math.PI * 3) * 1.5;
        dir = -1;
        armAngle = -22;

        // Wipe bottom mist right-to-left synced with squeegee blade
        if (mistBottomRef.current) {
          const rightCutPx = Math.max(0, Math.round(stageW - (x - 6)));
          mistBottomRef.current.style.clipPath = `inset(0 ${rightCutPx}px 0 0)`;
        }

        dropSpawnAccum += dt;
        if (dropSpawnAccum > 0.16) {
          dropSpawnAccum = 0;
          drops.push({
            x: x - 6,
            y: y + 26,
            vx: -8 + Math.random() * 14,
            vy: 28 + Math.random() * 24,
            life: 0,
            maxLife: 0.45,
          });
        }
      } else if (elapsedSec < 4.55) {
        // 5. GLEAM_CELEBRATE (3.55s -> 4.55s)
        const t = (elapsedSec - 3.55) / 1.0;
        x = leftX + (anchorX - leftX) * easeInOutSine(Math.min(1, t * 1.5));
        y = lane2Y - 12 * Math.sin(Math.min(1, t) * Math.PI);
        isHappy = true;
        armAngle = -28;
        if (mistBottomRef.current) mistBottomRef.current.style.opacity = "0";

        // Animate diagonal sheen sweep
        if (sheenRef.current) {
          const sheenT = Math.min(1, t * 1.25);
          const sheenX = -130 + sheenT * 350;
          const sheenOp = Math.sin(sheenT * Math.PI) * 0.65;
          sheenRef.current.style.opacity = sheenOp.toFixed(2);
          sheenRef.current.style.transform = `translateX(${sheenX}%) skewX(-12deg)`;
        }
        if (sparklesRef.current) {
          const spOp = Math.sin(Math.min(1, t * 1.1) * Math.PI);
          sparklesRef.current.style.opacity = Math.max(0, spOp).toFixed(2);
        }
      } else if (elapsedSec < TOTAL_MS / 1000) {
        // 6. RETRACT_EXIT (4.55s -> 5.30s): Smoothly pull completely above top edge
        const t = (elapsedSec - 4.55) / 0.75;
        const s = easeInOutSine(t);
        x = anchorX;
        y = lane2Y + (exitY - lane2Y) * s;
        armAngle = -8;
        if (sheenRef.current) sheenRef.current.style.opacity = "0";
        if (sparklesRef.current) sparklesRef.current.style.opacity = "0";
      } else {
        // Cycle complete
        if (!completed) {
          completed = true;
          botEl.style.transform = `translate3d(${anchorX}px, ${exitY}px, 0)`;
          onCompleteRef.current();
        }
        return;
      }

      const vx = (x - prevX) / dt;
      prevX = x;
      const tiltDeg = clamp(vx * 0.045, -10, 10);
      const legSwing = clamp(-vx * 0.07, -16, 16);

      // Update Bot transform (center top of bot at x, y)
      botEl.style.transform = `translate3d(${(x - 20).toFixed(1)}px, ${y.toFixed(1)}px, 0)`;

      if (torsoRef.current) {
        torsoRef.current.setAttribute(
          "transform",
          `rotate(${tiltDeg.toFixed(1)} 5.5 6)`
        );
      }
      if (armRef.current) {
        armRef.current.setAttribute(
          "transform",
          `rotate(${armAngle.toFixed(1)} 9 8)`
        );
      }
      if (legsRef.current) {
        legsRef.current.setAttribute(
          "transform",
          `rotate(${legSwing.toFixed(1)} 5.5 10)`
        );
      }

      // Eye expression + directional glance
      if (eyesNormalRef.current && eyesHappyRef.current) {
        eyesNormalRef.current.setAttribute("opacity", isHappy ? "0" : "1");
        eyesHappyRef.current.setAttribute("opacity", isHappy ? "1" : "0");
        const eyeShift = dir * 0.55;
        eyesNormalRef.current.setAttribute(
          "transform",
          `translate(${eyeShift.toFixed(2)}, 0)`
        );
      }

      // Update Quadratic Bezier Rope with physical lag opposite horizontal velocity
      if (ropePathRef.current) {
        const botAttachX = x;
        const botAttachY = Math.max(0, y + 4);
        const ctrlX = (anchorX + botAttachX) * 0.5 - clamp(vx * 0.09, -22, 22);
        const ctrlY = botAttachY * 0.5;
        ropePathRef.current.setAttribute(
          "d",
          `M ${anchorX.toFixed(1)},0 Q ${ctrlX.toFixed(1)},${ctrlY.toFixed(
            1
          )} ${botAttachX.toFixed(1)},${botAttachY.toFixed(1)}`
        );
      }

      // Step falling pixel water droplets on local canvas
      if (dropCtx) {
        dropCtx.clearRect(0, 0, stageW, stageH);
        for (let i = drops.length - 1; i >= 0; i -= 1) {
          const d = drops[i];
          d.life += dt;
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.vy += 190 * dt;
          if (d.life >= d.maxLife || d.y > stageH) {
            drops.splice(i, 1);
          } else {
            dropCtx.globalAlpha = 1 - d.life / d.maxLife;
            dropCtx.fillStyle = "#7DD3FC";
            dropCtx.fillRect(Math.round(d.x), Math.round(d.y), 2, 2);
          }
        }
        dropCtx.globalAlpha = 1;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (dropCtx) dropCtx.clearRect(0, 0, stageW, stageH);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
    >
      {/* Synchronized Mist Layers (wiped away cleanly by squeegee X) */}
      <div
        ref={mistTopRef}
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-[#94A3B8]/[0.08]"
      />
      <div
        ref={mistBottomRef}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[#94A3B8]/[0.08]"
      />

      {/* Diagonal Glass Sheen Sweep */}
      <div
        ref={sheenRef}
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent"
      />

      {/* 4-Point Sparkles on corners */}
      <div
        ref={sparklesRef}
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-0"
      >
        {[
          { top: "14%", right: "12%", color: "#FFFFFF" },
          { top: "24%", left: "14%", color: "#7DD3FC" },
          { bottom: "16%", right: "16%", color: "#FFFFFF" },
          { bottom: "20%", left: "18%", color: "#7DD3FC" },
        ].map((sp, i) => (
          <svg
            key={i}
            viewBox="0 0 8 8"
            className="pixelated absolute h-3 w-3"
            style={{ top: sp.top, right: sp.right, left: sp.left, bottom: sp.bottom }}
          >
            <rect x="3" y="0" width="2" height="8" fill={sp.color} />
            <rect x="0" y="3" width="8" height="2" fill={sp.color} />
          </svg>
        ))}
      </div>

      {/* Falling Pixel Water Drops Canvas */}
      <canvas
        ref={dropCanvasRef}
        className="pixelated pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Quadratic Bezier Rope SVG */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
        <path
          ref={ropePathRef}
          d="M 0,0 Q 0,0 0,0"
          fill="none"
          stroke="#8f9bb3"
          strokeWidth="1.5"
        />
      </svg>

      {/* Articulated 11x12 Cleaner Bot + Squeegee */}
      <div
        ref={botGroupRef}
        style={{ transform: "translate3d(-40px, -54px, 0)" }}
        className="pointer-events-none absolute top-0 left-0 will-change-transform"
      >
        <svg
          width="40"
          height="44"
          viewBox="0 0 11 12"
          shapeRendering="crispEdges"
          className="pixelated overflow-visible drop-shadow-[0_4px_8px_rgba(0,0,0,0.7)]"
        >
          <g ref={torsoRef}>
            {/* Antenna */}
            <rect x="5" y="0" width="1.02" height="1.02" fill={accentColor} />
            <rect x="5" y="1" width="1.02" height="1.02" fill="#8f9bb3" />
            {/* Head */}
            <rect x="2" y="2" width="7.02" height="1.02" fill="#dfe5f1" />
            <rect x="1" y="3" width="1.02" height="3.02" fill="#dfe5f1" />
            <rect x="9" y="3" width="1.02" height="3.02" fill="#dfe5f1" />
            <rect x="2" y="6" width="7.02" height="1.02" fill="#dfe5f1" />
            {/* Visor */}
            <rect x="2" y="3" width="7.02" height="3.02" fill="#151a24" />
            {/* Normal Eyes */}
            <g ref={eyesNormalRef} opacity="1">
              <rect x="3" y="3.5" width="1.5" height="2" fill={accentColor} />
              <rect x="6.5" y="3.5" width="1.5" height="2" fill={accentColor} />
            </g>
            {/* Happy Eyes (^ ^) */}
            <g ref={eyesHappyRef} opacity="0">
              <rect x="3" y="3" width="1.02" height="1.02" fill={accentColor} />
              <rect x="7" y="3" width="1.02" height="1.02" fill={accentColor} />
              <rect x="2" y="4" width="1.02" height="1.02" fill={accentColor} />
              <rect x="4" y="4" width="1.02" height="1.02" fill={accentColor} />
              <rect x="6" y="4" width="1.02" height="1.02" fill={accentColor} />
              <rect x="8" y="4" width="1.02" height="1.02" fill={accentColor} />
            </g>
            {/* Neck & Torso */}
            <rect x="3" y="7" width="5.02" height="1.02" fill="#8f9bb3" />
            <rect x="1" y="8" width="1.02" height="2.02" fill="#8f9bb3" />
            <rect x="2" y="8" width="7.02" height="1.02" fill="#dfe5f1" />
            <rect x="5" y="8" width="1.02" height="1.02" fill={accentColor} />
            <rect x="3" y="9" width="5.02" height="1.02" fill="#dfe5f1" />

            {/* Articulated Squeegee Arm */}
            <g ref={armRef}>
              <rect x="9" y="8" width="1.5" height="1.5" fill="#8f9bb3" />
              <rect x="10" y="7" width="1.2" height="3" fill="#dfe5f1" />
              <rect x="9.5" y="9.5" width="4.5" height="1.6" fill="#38BDF8" />
            </g>

            {/* Pendulum Dangling Legs */}
            <g ref={legsRef}>
              <rect x="3" y="10" width="1.02" height="1.02" fill="#dfe5f1" />
              <rect x="7" y="10" width="1.02" height="1.02" fill="#dfe5f1" />
              <rect x="2" y="11" width="2.02" height="1.02" fill="#8f9bb3" />
              <rect x="7" y="11" width="2.02" height="1.02" fill="#8f9bb3" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}

/**
 * Optional Ledge Polisher Bot patrolling strictly in the outer bottom margins
 * of the Credly Vault card, keeping a wide center safe-zone around `05+`.
 */
export function CredlyCornerPolisher({
  active,
  accentColor = "#F59E0B",
}: {
  active: boolean;
  accentColor?: string;
}) {
  if (!active) return null;

  return (
    <motion.div
      aria-hidden="true"
      animate={{
        x: [0, 14, 0, -6, 0],
      }}
      transition={{
        duration: 4.6,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="pointer-events-none absolute bottom-1.5 left-3 z-20"
    >
      <svg
        width="26"
        height="28"
        viewBox="0 0 11 12"
        shapeRendering="crispEdges"
        className="pixelated drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)]"
      >
        <rect x="5" y="0" width="1.02" height="1.02" fill={accentColor} />
        <rect x="5" y="1" width="1.02" height="1.02" fill="#8f9bb3" />
        <rect x="2" y="2" width="7.02" height="1.02" fill="#dfe5f1" />
        <rect x="1" y="3" width="1.02" height="3.02" fill="#dfe5f1" />
        <rect x="9" y="3" width="1.02" height="3.02" fill="#dfe5f1" />
        <rect x="2" y="6" width="7.02" height="1.02" fill="#dfe5f1" />
        <rect x="2" y="3" width="7.02" height="3.02" fill="#151a24" />
        <rect x="3" y="3.5" width="1.5" height="2" fill={accentColor} />
        <rect x="6.5" y="3.5" width="1.5" height="2" fill={accentColor} />
        <rect x="3" y="7" width="5.02" height="1.02" fill="#8f9bb3" />
        <rect x="1" y="8" width="1.02" height="2.02" fill="#8f9bb3" />
        <rect x="9" y="8" width="1.02" height="2.02" fill="#8f9bb3" />
        <rect x="2" y="8" width="7.02" height="1.02" fill="#dfe5f1" />
        <rect x="5" y="8" width="1.02" height="1.02" fill={accentColor} />
        <rect x="3" y="9" width="5.02" height="1.02" fill="#dfe5f1" />
        <rect x="3" y="10" width="1.02" height="1.02" fill="#dfe5f1" />
        <rect x="7" y="10" width="1.02" height="1.02" fill="#dfe5f1" />
        <rect x="2" y="11" width="2.02" height="1.02" fill="#8f9bb3" />
        <rect x="7" y="11" width="2.02" height="1.02" fill="#8f9bb3" />
      </svg>
    </motion.div>
  );
}
