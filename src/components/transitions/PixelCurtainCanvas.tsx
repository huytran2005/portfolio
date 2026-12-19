"use client";

import { useEffect, useRef } from "react";

export type CurtainPhase = "idle" | "cover" | "holding" | "reveal";

interface ColumnConfig {
  offset: number;
  speedFactor: number;
}

interface PixelCurtainCanvasProps {
  phase: CurtainPhase;
  onCoverComplete?: () => void;
  onRevealComplete?: () => void;
}

const COVER_DURATION_MS = 400;
const REVEAL_DURATION_MS = 460;

// 4-layer dark nocturnal palette matching the portfolio theme
const COLOR_CORE = "#0B1120";
const COLOR_MID = "#1E2942";
const COLOR_ACCENT = "#38BDF8";

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutExpo(t: number): number {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/**
 * Deterministic 2D hash for crisp checkerboard + density dither pattern.
 */
function shouldDrawDitherCell(col: number, row: number, density: number): boolean {
  const isChecker = (col + row) % 2 === 0;
  if (density >= 0.75) {
    return isChecker || ((col * 7 + row * 13) & 3) !== 0;
  }
  if (density >= 0.5) {
    return isChecker;
  }
  // 25% sparse trailing edge
  return isChecker && ((col + row * 3) & 3) === 0;
}

function buildColumns(colCount: number): ColumnConfig[] {
  const cols: ColumnConfig[] = [];
  for (let i = 0; i < colCount; i += 1) {
    // Controlled sin wave + subtle deterministic pseudo-noise for organic pixel waterfall
    const wave = Math.sin(i * 0.42) * 0.5 + 0.5;
    const noise = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
    const offset = wave * 0.14 + noise * 0.1;
    const speedFactor = 0.85 + ((i * 7) % 11) / 36; // ~0.85 - 1.13
    cols.push({ offset, speedFactor });
  }
  return cols;
}

/**
 * 60fps <canvas> Multi-layer Pixel Dither Curtain engine.
 * Renders staggered vertical pixel columns with 4 color bands + checkerboard dither edges.
 */
export function PixelCurtainCanvas({
  phase,
  onCoverComplete,
  onRevealComplete,
}: PixelCurtainCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const columnsRef = useRef<ColumnConfig[]>([]);
  const metricsRef = useRef<{
    width: number;
    height: number;
    cellSize: number;
    colCount: number;
  }>({ width: 0, height: 0, cellSize: 10, colCount: 0 });

  const onCoverRef = useRef(onCoverComplete);
  const onRevealRef = useRef(onRevealComplete);
  useEffect(() => {
    onCoverRef.current = onCoverComplete;
    onRevealRef.current = onRevealComplete;
  }, [onCoverComplete, onRevealComplete]);

  // Setup crisp integer DPR canvas sizing + resize handler
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return;

    const updateSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      const cellSize = width < 640 ? 8 : 10;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = false;
      }

      const colCount = Math.ceil(width / cellSize);
      metricsRef.current = { width, height, cellSize, colCount };
      columnsRef.current = buildColumns(colCount);
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Phase animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const { width, height } = metricsRef.current;

    if (phase === "idle") {
      ctx.clearRect(0, 0, width, height);
      return;
    }

    if (phase === "holding") {
      ctx.fillStyle = COLOR_CORE;
      ctx.fillRect(0, 0, width, height);
      return;
    }

    const isCover = phase === "cover";
    const duration = isCover ? COVER_DURATION_MS : REVEAL_DURATION_MS;
    const start = performance.now();
    const cols = columnsRef.current;

    const drawFrame = (now: number) => {
      const { width: w, height: h, cellSize: cs, colCount: count } =
        metricsRef.current;
      const rawT = Math.min((now - start) / duration, 1);
      const eased = isCover ? easeInOutCubic(rawT) : easeOutExpo(rawT);

      ctx.clearRect(0, 0, w, h);

      // Extra overhang distance so staggered dither edges fully enter & exit viewport
      const totalTravel = h + cs * 14;
      const midBand = cs * 4;
      const accentBand = cs * 2;
      const ditherBands = 3; // 75%, 50%, 25%

      for (let c = 0; c < count; c += 1) {
        const cfg = cols[c] ?? { offset: 0, speedFactor: 1 };
        const colProgress = Math.min(
          Math.max((eased - cfg.offset * 0.45) * cfg.speedFactor * 1.28, 0),
          1
        );

        const x = Math.floor(c * cs);
        const colW = Math.min(cs, w - x);

        if (isCover) {
          // Curtain drops from top -> covers full screen
          const leadY = Math.floor((colProgress * totalTravel) / cs) * cs;
          const coreH = Math.max(0, leadY - midBand - accentBand);

          if (coreH > 0) {
            ctx.fillStyle = COLOR_CORE;
            ctx.fillRect(x, 0, colW, Math.min(coreH, h));
          }

          if (leadY - accentBand > 0 && coreH < h) {
            ctx.fillStyle = COLOR_MID;
            ctx.fillRect(x, Math.max(0, coreH), colW, midBand);
          }

          if (leadY > 0 && leadY - accentBand < h) {
            ctx.fillStyle = COLOR_ACCENT;
            ctx.fillRect(x, leadY - accentBand, colW, accentBand);
          }

          // 3-step checkerboard dither leading edge (75% -> 50% -> 25%) + 1px crisp border
          const baseRow = Math.floor(leadY / cs);
          for (let d = 0; d < ditherBands; d += 1) {
            const dy = leadY + d * cs;
            if (dy >= h) break;
            const density = d === 0 ? 0.75 : d === 1 ? 0.5 : 0.25;
            if (shouldDrawDitherCell(c, baseRow + d, density)) {
              ctx.fillStyle = d === 0 ? COLOR_ACCENT : COLOR_MID;
              ctx.fillRect(x, dy, colW, cs);
            }
          }

          // Thin 1px faint border at edge
          if (leadY + ditherBands * cs < h && leadY > 0) {
            ctx.fillStyle = "rgba(56, 189, 248, 0.28)";
            ctx.fillRect(x, leadY + ditherBands * cs, colW, 1);
          }
        } else {
          // Reveal phase: curtain drops off bottom, exposing content from top
          const topEdge =
            Math.floor(((colProgress * totalTravel - cs * 8) / cs)) * cs;
          const coreStart = topEdge + midBand + accentBand;

          // Trailing 3-step checkerboard dither edge above the revealing curtain
          const baseRow = Math.floor(topEdge / cs);
          for (let d = 0; d < ditherBands; d += 1) {
            const dy = topEdge - (d + 1) * cs;
            if (dy + cs < 0 || dy >= h) continue;
            const density = d === 0 ? 0.75 : d === 1 ? 0.5 : 0.25;
            if (shouldDrawDitherCell(c, baseRow - d, density)) {
              ctx.fillStyle = d === 0 ? COLOR_ACCENT : COLOR_MID;
              ctx.fillRect(x, dy, colW, cs);
            }
          }

          if (topEdge > -1 && topEdge < h) {
            ctx.fillStyle = "rgba(56, 189, 248, 0.3)";
            ctx.fillRect(x, Math.max(0, topEdge - ditherBands * cs - 1), colW, 1);
          }

          if (topEdge < h && topEdge + accentBand > 0) {
            ctx.fillStyle = COLOR_ACCENT;
            ctx.fillRect(x, topEdge, colW, accentBand);
          }

          if (topEdge + accentBand < h && coreStart > 0) {
            ctx.fillStyle = COLOR_MID;
            ctx.fillRect(x, topEdge + accentBand, colW, midBand);
          }

          if (coreStart < h) {
            ctx.fillStyle = COLOR_CORE;
            ctx.fillRect(x, Math.max(0, coreStart), colW, h - Math.max(0, coreStart));
          }
        }
      }

      if (rawT < 1) {
        rafRef.current = requestAnimationFrame(drawFrame);
      } else {
        rafRef.current = null;
        if (isCover) {
          ctx.fillStyle = COLOR_CORE;
          ctx.fillRect(0, 0, w, h);
          onCoverRef.current?.();
        } else {
          ctx.clearRect(0, 0, w, h);
          onRevealRef.current?.();
        }
      }
    };

    rafRef.current = requestAnimationFrame(drawFrame);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [phase]);

  const blockInput = phase === "cover" || phase === "holding";

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pixelated fixed inset-0 z-[9999] h-full w-full ${
        blockInput ? "pointer-events-auto" : "pointer-events-none"
      }`}
    />
  );
}
