"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { useMotionPreference } from "@/hooks/useMotionPreference";

interface BotEntity {
  id: string;
  team: "cyan" | "gold";
  role: "front" | "back";
  homeX: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  knees: number;
  armUp: number;
  celebrate: number;
  sad: number;
  isBlocking: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

interface TrailDot {
  x: number;
  y: number;
  alpha: number;
  color: string;
}

const TEAM_CYAN = "#38BDF8";
const TEAM_GOLD = "#F59E0B";
const BODY_DARK = "#1E293B";
const GRAVITY = 470;

function predictBallLandingX(
  bx: number,
  by: number,
  bvx: number,
  bvy: number,
  targetY: number,
  width: number
): number {
  const dy = targetY - by;
  const disc = bvy * bvy + 2 * GRAVITY * Math.max(0, dy);
  const t = (-bvy + Math.sqrt(Math.max(0, disc))) / GRAVITY;
  let px = bx + bvx * t;
  if (px < 18) px = 18 + (18 - px);
  if (px > width - 18) px = width - 18 - (px - (width - 18));
  return Math.max(18, Math.min(width - 18, px));
}

/**
 * Compute parabolic velocity (vx, vy) to send ball from (x0, y0) to (x1, y1) in `flightSec`.
 */
function solveArcVelocity(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  flightSec: number
): { vx: number; vy: number } {
  const t = Math.max(0.28, flightSec);
  const vx = (x1 - x0) / t;
  const vy = (y1 - y0 - 0.5 * GRAVITY * t * t) / t;
  return { vx, vy };
}

function drawNocturnalParkScenery(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  groundY: number,
  elapsedSec: number
) {
  // 1. Distant Sky & Twinkling Pixel Stars + Crescent Moon
  const stars = [
    { x: 0.18, y: 12, phase: 0.2 },
    { x: 0.34, y: 20, phase: 1.8 },
    { x: 0.62, y: 16, phase: 0.9 },
    { x: 0.78, y: 11, phase: 2.5 },
    { x: 0.89, y: 24, phase: 3.1 },
  ];
  for (const s of stars) {
    const twinkle = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(elapsedSec * 1.4 + s.phase));
    ctx.fillStyle = `rgba(226, 232, 240, ${twinkle.toFixed(2)})`;
    ctx.fillRect(Math.round(width * s.x), s.y, 2, 2);
  }

  // Slender pixel crescent moon in upper-right sky
  const moonX = Math.round(width * 0.71);
  const moonY = 12;
  ctx.fillStyle = "rgba(253, 230, 138, 0.55)";
  ctx.fillRect(moonX + 2, moonY, 4, 2);
  ctx.fillRect(moonX, moonY + 2, 3, 4);
  ctx.fillRect(moonX + 2, moonY + 6, 4, 2);

  // Distant low silhouette hills / treeline
  ctx.fillStyle = "#0E172A";
  ctx.fillRect(0, groundY - 22, width, 22);
  ctx.fillStyle = "#111D33";
  for (let hx = 0; hx < width; hx += 28) {
    const bump = ((hx * 17) % 9) + 12;
    ctx.fillRect(hx, groundY - bump, 24, bump);
  }

  // 2. Multi-tone Night Park Trees with gentle wind sway
  const sway = Math.round(Math.sin(elapsedSec * 1.3));
  const drawNightTree = (
    tx: number,
    scale: number,
    rimColor: string,
    swayOffset: number
  ) => {
    const x = Math.round(tx);
    const trunkH = Math.round(22 * scale);
    const base = groundY;
    // Trunk
    ctx.fillStyle = "#1B1917";
    ctx.fillRect(x - 2, base - trunkH, 4, trunkH);

    // Layered dark forest canopy
    const cy = base - trunkH - Math.round(10 * scale);
    const s = swayOffset;
    ctx.fillStyle = "#0F2922";
    ctx.fillRect(x - 14 + s, cy - 4, 28, 16);
    ctx.fillRect(x - 10 + s, cy - 12, 20, 10);

    ctx.fillStyle = "#184738";
    ctx.fillRect(x - 11 + s, cy - 6, 22, 12);
    ctx.fillRect(x - 7 + s, cy - 11, 14, 7);

    ctx.fillStyle = "#266B53";
    ctx.fillRect(x - 6 + s, cy - 9, 10, 6);

    // Subtle moonlight/lamp rim highlights
    ctx.fillStyle = rimColor;
    ctx.fillRect(x - 5 + s, cy - 12, 5, 2);
    ctx.fillRect(x + 6 + s, cy - 5, 3, 2);
  };

  drawNightTree(width * 0.06, 0.95, "rgba(245, 158, 11, 0.35)", sway);
  drawNightTree(width * 0.54, 0.78, "rgba(56, 189, 248, 0.25)", -sway);
  drawNightTree(width * 0.94, 0.95, "rgba(245, 158, 11, 0.35)", sway);

  // Low park bushes & grass tufts along edges
  const bushes = [width * 0.03, width * 0.13, width * 0.87, width * 0.97];
  for (const bx of bushes) {
    const x = Math.round(bx);
    ctx.fillStyle = "#0F2922";
    ctx.fillRect(x - 8, groundY - 7, 16, 7);
    ctx.fillStyle = "#184738";
    ctx.fillRect(x - 5, groundY - 9, 10, 5);
  }
  ctx.fillStyle = "#266B53";
  for (let gx = 16; gx < width - 16; gx += 34) {
    if ((gx * 3) % 5 === 0) {
      ctx.fillRect(gx, groundY - 2, 2, 2);
    }
  }

  // 3. Two Park Lamp Posts with Checkerboard Dither Light Cones
  const lampPositions = [Math.round(width * 0.1), Math.round(width * 0.9)];
  for (const lx of lampPositions) {
    const poleTop = groundY - 68;
    // Slender pole
    ctx.fillStyle = "#334155";
    ctx.fillRect(lx - 1, poleTop, 2, 68);
    ctx.fillRect(lx - 4, poleTop, 8, 2);

    // Warm lamp bulb
    ctx.fillStyle = "#F59E0B";
    ctx.fillRect(lx - 3, poleTop + 2, 6, 3);
    ctx.fillStyle = "#FCD34D";
    ctx.fillRect(lx - 2, poleTop + 2, 4, 2);

    // Checkerboard dither light cone beneath lamp
    for (let dy = 8; dy <= 64; dy += 4) {
      const coneHalfW = Math.round(4 + (dy / 64) * 24);
      const alpha = Math.max(0.03, 0.13 * (1 - dy / 72));
      ctx.fillStyle = `rgba(252, 211, 77, ${alpha.toFixed(3)})`;
      for (let dx = -coneHalfW; dx <= coneHalfW; dx += 4) {
        if (((dx + dy) / 4) % 2 === 0) {
          ctx.fillRect(lx + dx, poleTop + dy, 2, 2);
        }
      }
    }
  }

  // 4. Court Surface & Crisp Boundary Lines
  ctx.fillStyle = "#0B1220";
  ctx.fillRect(10, groundY, width - 20, 4);
  ctx.fillStyle = "rgba(148, 163, 184, 0.35)";
  ctx.fillRect(14, groundY, width - 28, 1);
  // Endline & Center ticks
  ctx.fillStyle = "rgba(56, 189, 248, 0.65)";
  ctx.fillRect(14, groundY - 1, 2, 3);
  ctx.fillStyle = "rgba(245, 158, 11, 0.65)";
  ctx.fillRect(width - 16, groundY - 1, 2, 3);
}

function drawPixelBot(
  ctx: CanvasRenderingContext2D,
  bot: BotEntity,
  groundY: number,
  ballX: number,
  ballY: number,
  elapsedSec: number
) {
  const accent = bot.team === "cyan" ? TEAM_CYAN : TEAM_GOLD;
  const x = Math.round(bot.x);
  const crouchPx = Math.round(bot.knees * 2 + (bot.sad > 0 ? 2 : 0));
  const baseY = Math.round(groundY - bot.y);
  const stride = Math.abs(bot.vx) > 14 ? Math.sin(elapsedSec * 19) : 0;

  // Ground contact shadow
  const shadowScale = Math.max(0.45, 1 - bot.y / 64);
  ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
  ctx.fillRect(
    Math.round(x - 6 * shadowScale),
    Math.round(groundY - 1),
    Math.round(12 * shadowScale),
    2
  );

  // Legs
  const leftLegOff = stride > 0.25 ? -1 : 0;
  const rightLegOff = stride < -0.25 ? -1 : 0;
  ctx.fillStyle = "#E6EDF7";
  ctx.fillRect(x - 4, baseY - 5 + crouchPx + leftLegOff, 3, Math.max(2, 5 - crouchPx));
  ctx.fillStyle = "#9AA8C2";
  ctx.fillRect(x + 1, baseY - 5 + crouchPx + rightLegOff, 3, Math.max(2, 5 - crouchPx));

  // Torso
  const torsoY = baseY - 12 + crouchPx;
  ctx.fillStyle = BODY_DARK;
  ctx.fillRect(x - 5, torsoY, 10, 7);
  ctx.fillStyle = accent;
  ctx.fillRect(x - 2, torsoY + 2, 4, 2);

  // Head + Visor
  const headY = torsoY - 9 + (bot.sad > 0 ? 1 : 0);
  ctx.fillStyle = "#E6EDF7";
  ctx.fillRect(x - 6, headY, 12, 8);
  ctx.fillStyle = "#090C14";
  ctx.fillRect(x - 5, headY + 1, 10, 6);

  // Eyes tracking the ball (slouch/dim when sad)
  const lookX = ballX > x + 12 ? 1 : ballX < x - 12 ? -1 : 0;
  const lookY = bot.sad > 0 ? 1 : ballY < headY - 14 ? -1 : 0;
  ctx.fillStyle = bot.sad > 0 ? "#64748B" : accent;
  ctx.fillRect(x - 3 + lookX, headY + 3 + lookY, 2, bot.sad > 0 ? 1 : 2);
  ctx.fillRect(x + 1 + lookX, headY + 3 + lookY, 2, bot.sad > 0 ? 1 : 2);

  // Antenna / Role badge (front vs back subtle pip)
  ctx.fillStyle = accent;
  ctx.fillRect(x - 1, headY - 2, 2, 2);

  // Arms
  const facing = bot.team === "cyan" ? 1 : -1;
  ctx.fillStyle = "#E6EDF7";
  if (bot.armUp > 0 || bot.celebrate > 0 || bot.isBlocking) {
    ctx.fillRect(x + facing * 5, torsoY - 4, 2, 5);
    ctx.fillRect(x - facing * 7, torsoY - 3, 2, 4);
  } else {
    ctx.fillRect(x - 7, torsoY + 1, 2, 4);
    ctx.fillRect(x + 5, torsoY + 1, 2, 4);
  }
}

function drawVolleyball(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  groundY: number,
  spinAngle: number
) {
  const x = Math.round(bx);
  const y = Math.round(by);
  const heightAboveGround = Math.max(0, groundY - by);

  const shadowRatio = Math.max(0.25, 1 - heightAboveGround / 110);
  ctx.fillStyle = `rgba(0, 0, 0, ${(0.55 * shadowRatio).toFixed(2)})`;
  ctx.fillRect(
    Math.round(x - 5 * shadowRatio),
    Math.round(groundY - 1),
    Math.round(10 * shadowRatio),
    2
  );

  ctx.fillStyle = "#E6EDF7";
  ctx.fillRect(x - 3, y - 4, 6, 8);
  ctx.fillRect(x - 4, y - 3, 8, 6);

  const seamStep =
    Math.floor(((spinAngle % (Math.PI * 2)) + Math.PI * 2) / (Math.PI / 2)) % 4;
  ctx.fillStyle = "#38BDF8";
  if (seamStep % 2 === 0) {
    ctx.fillRect(x - 1, y - 3, 2, 6);
  } else {
    ctx.fillRect(x - 3, y - 1, 6, 2);
  }
  ctx.fillStyle = "#F59E0B";
  ctx.fillRect(
    x + (seamStep < 2 ? 1 : -2),
    y + (seamStep % 2 === 0 ? -2 : 1),
    2,
    2
  );
}

/**
 * 60fps 2v2 Pixel Bot Volleyball Mini-Game in a Nocturnal Park setting.
 * Enforces real 2-3 touch volleyball teamwork (Pass -> Set -> Spike + Block Jump)
 * so all 4 bots participate actively.
 */
export function FooterVolleyballCourt() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();
  const isActive = fxEnabled && !prefersReducedMotion;

  const isVisibleRef = useRef(true);
  const bumpRequestRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || typeof window === "undefined") return;

    let width = 420;
    let height = 136;
    let groundY = height - 4;

    const syncCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(240, Math.floor(rect.width));
      height = Math.max(118, Math.floor(rect.height));
      groundY = height - 4;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = false;
      }
    };

    syncCanvasSize();

    const makeBots = (w: number): BotEntity[] => [
      { id: "cyan-back", team: "cyan", role: "back", homeX: w * 0.16, x: w * 0.16, y: 0, vx: 0, vy: 0, knees: 0, armUp: 0, celebrate: 0, sad: 0, isBlocking: false },
      { id: "cyan-front", team: "cyan", role: "front", homeX: w * 0.36, x: w * 0.36, y: 0, vx: 0, vy: 0, knees: 0, armUp: 0, celebrate: 0, sad: 0, isBlocking: false },
      { id: "gold-front", team: "gold", role: "front", homeX: w * 0.64, x: w * 0.64, y: 0, vx: 0, vy: 0, knees: 0, armUp: 0, celebrate: 0, sad: 0, isBlocking: false },
      { id: "gold-back", team: "gold", role: "back", homeX: w * 0.84, x: w * 0.84, y: 0, vx: 0, vy: 0, knees: 0, armUp: 0, celebrate: 0, sad: 0, isBlocking: false },
    ];

    let bots = makeBots(width);
    const score = { cyan: 0, gold: 0 };
    const netHeight = 32;
    let netWobble = 0;

    const ball = {
      x: width * 0.5,
      y: groundY - 58,
      vx: 110,
      vy: -130,
      spin: 0,
      isSpiked: false,
      lastTouchTeam: "cyan" as "cyan" | "gold",
      lastHitterId: "",
      touchesOnSide: 0,
      bounces: 0,
    };

    type RallyPhase = "playing" | "point_pause";
    let rallyPhase: RallyPhase = "playing";
    let phaseTimer = 0;
    let servingTeam: "cyan" | "gold" = "cyan";
    let serveRoleToggle: Record<"cyan" | "gold", "front" | "back"> = {
      cyan: "back",
      gold: "back",
    };

    const particles: Particle[] = [];
    const trail: TrailDot[] = [];

    const spawnImpact = (ix: number, iy: number, color: string, count: number) => {
      for (let i = 0; i < count; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 85;
        particles.push({
          x: ix,
          y: iy,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 35,
          color: i % 2 === 0 ? color : "#FFFFFF",
          life: 0,
          maxLife: 0.35 + Math.random() * 0.2,
          size: Math.random() > 0.5 ? 3 : 2,
        });
      }
    };

    const startServe = (team: "cyan" | "gold") => {
      servingTeam = team;
      rallyPhase = "playing";
      const role = serveRoleToggle[team];
      serveRoleToggle = {
        ...serveRoleToggle,
        [team]: role === "back" ? "front" : "back",
      };
      const server =
        bots.find((b) => b.team === team && b.role === role) ?? bots[0];

      const startX = server.x;
      const targetDeep = Math.random() < 0.55;
      const targetX =
        team === "cyan"
          ? targetDeep
            ? width * (0.78 + Math.random() * 0.1)
            : width * (0.58 + Math.random() * 0.1)
          : targetDeep
            ? width * (0.12 + Math.random() * 0.1)
            : width * (0.32 + Math.random() * 0.1);

      const arc = solveArcVelocity(
        startX,
        groundY - 22,
        targetX,
        groundY - 18,
        0.72 + Math.random() * 0.14
      );
      ball.x = startX;
      ball.y = groundY - 22;
      ball.vx = arc.vx;
      ball.vy = arc.vy;
      ball.isSpiked = false;
      ball.lastTouchTeam = team;
      ball.lastHitterId = server.id;
      ball.touchesOnSide = 0; // Reset touch count for receiving side
      ball.bounces = 0;

      server.armUp = 0.28;
      spawnImpact(
        startX,
        groundY - 22,
        team === "cyan" ? TEAM_CYAN : TEAM_GOLD,
        4
      );
    };

    const drawScene = (elapsedSec: number) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // Layers 1-3: Sky, Moon, Park Trees, Lamp Dither Cones, Ground Lines
      drawNocturnalParkScenery(ctx, width, height, groundY, elapsedSec);

      const netX = Math.round(width / 2);

      // Subtle LED scoreboard high above net
      const scoreText = `${String(score.cyan).padStart(2, "0")} : ${String(
        score.gold
      ).padStart(2, "0")}`;
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(226, 232, 240, 0.72)";
      ctx.fillText(scoreText, netX, 13);

      // Center Volleyball Net with wobble
      const wobbleOffset = Math.round(Math.sin(elapsedSec * 36) * netWobble);
      const netTopY = groundY - netHeight;
      ctx.fillStyle = "#475569";
      ctx.fillRect(netX - 1, netTopY, 2, netHeight);
      ctx.fillStyle = "#E6EDF7";
      ctx.fillRect(netX - 2 + wobbleOffset, netTopY, 4, 2);
      ctx.fillStyle = "rgba(230, 237, 247, 0.45)";
      for (let ny = netTopY + 4; ny < groundY - 3; ny += 4) {
        ctx.fillRect(netX - 1 + (ny % 8 === 0 ? wobbleOffset : 0), ny, 2, 2);
      }

      // Spike motion trail
      for (const dot of trail) {
        ctx.globalAlpha = dot.alpha * 0.48;
        ctx.fillStyle = dot.color;
        ctx.fillRect(Math.round(dot.x - 2), Math.round(dot.y - 2), 4, 4);
      }
      ctx.globalAlpha = 1;

      // Layer 4: All 4 Bots + Ball + Particles
      for (const bot of bots) {
        drawPixelBot(ctx, bot, groundY, ball.x, ball.y, elapsedSec);
      }
      drawVolleyball(ctx, ball.x, ball.y, groundY, ball.spin);

      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;
    };

    if (!isActive) {
      bots = makeBots(width);
      ball.x = width * 0.5;
      ball.y = groundY - 52;
      drawScene(0);
      const ro = new ResizeObserver(() => {
        syncCanvasSize();
        bots = makeBots(width);
        ball.x = width * 0.5;
        ball.y = groundY - 52;
        drawScene(0);
      });
      ro.observe(container);
      return () => ro.disconnect();
    }

    startServe("cyan");

    const ro = new ResizeObserver(() => {
      syncCanvasSize();
      for (const b of bots) {
        b.homeX =
          b.team === "cyan"
            ? b.role === "back"
              ? width * 0.16
              : width * 0.36
            : b.role === "front"
              ? width * 0.64
              : width * 0.84;
      }
    });
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let rafId = 0;
    let lastTime = performance.now();

    const stepSimulation = (dt: number) => {
      const netX = width / 2;

      if (bumpRequestRef.current) {
        const req = bumpRequestRef.current;
        bumpRequestRef.current = null;
        const dir = req.x < netX ? 1 : -1;
        ball.vy = -235;
        ball.vx = dir * (130 + Math.random() * 40);
        ball.isSpiked = true;
        ball.bounces = 0;
        ball.touchesOnSide = 0;
        ball.lastHitterId = "";
        rallyPhase = "playing";
        spawnImpact(ball.x, ball.y, "#38BDF8", 6);
      }

      netWobble = Math.max(0, netWobble - dt * 6);
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        if (p.life >= p.maxLife) particles.splice(i, 1);
      }

      if (ball.isSpiked && rallyPhase === "playing") {
        trail.push({
          x: ball.x,
          y: ball.y,
          alpha: 0.9,
          color: ball.lastTouchTeam === "cyan" ? TEAM_CYAN : TEAM_GOLD,
        });
        if (trail.length > 5) trail.shift();
      }
      for (let i = trail.length - 1; i >= 0; i -= 1) {
        trail[i].alpha -= dt * 3.5;
        if (trail[i].alpha <= 0) trail.splice(i, 1);
      }

      ball.vy += GRAVITY * dt;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.spin += ball.vx * 0.04 * dt;

      // Ceiling & wall bounds
      if (ball.y < 16) {
        ball.y = 16;
        ball.vy = Math.abs(ball.vy) * 0.6;
      }
      if (ball.x < 12) {
        ball.x = 12;
        ball.vx = Math.abs(ball.vx) * 0.85;
      }
      if (ball.x > width - 12) {
        ball.x = width - 12;
        ball.vx = -Math.abs(ball.vx) * 0.85;
      }

      // Net collision
      const netTopY = groundY - netHeight;
      if (Math.abs(ball.x - netX) < 5 && ball.y > netTopY - 3) {
        if (ball.y < netTopY + 5) {
          ball.vy = -Math.abs(ball.vy) * 0.55 - 40;
          netWobble = 2.5;
        } else {
          ball.vx = -ball.vx * 0.6;
          ball.x = ball.x < netX ? netX - 6 : netX + 6;
          netWobble = 3;
        }
      }

      // Ground bounce & scoring
      if (ball.y >= groundY - 4) {
        ball.y = groundY - 4;
        ball.isSpiked = false;
        if (rallyPhase === "playing") {
          const winner: "cyan" | "gold" = ball.x < netX ? "gold" : "cyan";
          const loser: "cyan" | "gold" = winner === "cyan" ? "gold" : "cyan";
          score[winner] += 1;
          rallyPhase = "point_pause";
          phaseTimer = 1.25;
          servingTeam = winner;
          ball.bounces = 1;
          ball.vy = -90;
          ball.vx *= 0.4;
          for (const b of bots) {
            if (b.team === winner) b.celebrate = 0.95;
            if (b.team === loser) b.sad = 1.1;
          }
          spawnImpact(
            ball.x,
            groundY - 3,
            winner === "cyan" ? TEAM_CYAN : TEAM_GOLD,
            6
          );
        } else {
          ball.bounces += 1;
          ball.vy = ball.bounces < 3 ? -Math.abs(ball.vy) * 0.45 : 0;
          ball.vx *= 0.72;
        }
      }

      if (rallyPhase === "point_pause") {
        phaseTimer -= dt;
        if (phaseTimer <= 0) {
          startServe(servingTeam);
        }
      }

      // Real 2v2 AI: Assign receiver (cannot be `lastHitterId` on same side!) + Off-ball teammate & Blocker
      const landingX = predictBallLandingX(
        ball.x,
        ball.y,
        ball.vx,
        ball.vy,
        groundY - 16,
        width
      );
      const ballSide: "cyan" | "gold" = ball.x < netX ? "cyan" : "gold";
      const targetSide: "cyan" | "gold" = landingX < netX ? "cyan" : "gold";

      // Pick eligible receiver on `targetSide` (forbid hitting twice in a row!)
      const eligibleReceivers = bots.filter(
        (b) => b.team === targetSide && b.id !== ball.lastHitterId
      );
      let primaryReceiver: BotEntity | undefined;
      if (eligibleReceivers.length === 1) {
        primaryReceiver = eligibleReceivers[0];
      } else if (eligibleReceivers.length === 2) {
        // Choose whichever bot is closer to predicted landing
        const d0 = Math.abs(eligibleReceivers[0].x - landingX);
        const d1 = Math.abs(eligibleReceivers[1].x - landingX);
        primaryReceiver = d0 <= d1 ? eligibleReceivers[0] : eligibleReceivers[1];
      }

      for (const b of bots) {
        b.armUp = Math.max(0, b.armUp - dt);
        b.celebrate = Math.max(0, b.celebrate - dt);
        b.sad = Math.max(0, b.sad - dt);
        b.knees = Math.max(0, b.knees - dt * 3);
        if (b.y <= 0) b.isBlocking = false;

        if (b.y > 0 || b.vy !== 0) {
          b.vy -= GRAVITY * 0.85 * dt;
          b.y += b.vy * dt;
          if (b.y <= 0) {
            b.y = 0;
            b.vy = 0;
            b.isBlocking = false;
          }
        } else if (b.celebrate > 0 && Math.random() < 0.08) {
          b.vy = 95;
        }

        const minX = b.team === "cyan" ? 16 : netX + 12;
        const maxX = b.team === "cyan" ? netX - 12 : width - 16;
        let targetX = b.homeX;

        if (rallyPhase === "playing") {
          if (b.id === primaryReceiver?.id) {
            // Active receiver runs to predicted landing
            targetX = landingX;
            if (ball.vy > 0 && Math.abs(ball.x - b.x) < 28) {
              b.knees = 0.85;
            }
          } else if (b.team === targetSide) {
            // Teammate off-ball positioning: move near net/attack line ready for Touch 2/3!
            targetX = b.team === "cyan" ? width * 0.39 : width * 0.61;
          } else if (b.role === "front" && ballSide !== b.team) {
            // Opponent front blocker watches net & occasionally jumps to block a spike
            targetX = b.team === "cyan" ? netX - 15 : netX + 15;
            if (
              ball.isSpiked &&
              Math.abs(ball.x - netX) < 42 &&
              b.y === 0 &&
              Math.random() < 0.06
            ) {
              b.vy = 125;
              b.isBlocking = true;
              b.armUp = 0.3;
            }
          }
        }

        targetX = Math.max(minX, Math.min(maxX, targetX));
        const dx = targetX - b.x;
        const maxSpeed = 160;
        const desiredVx =
          Math.abs(dx) < 3
            ? 0
            : Math.sign(dx) * Math.min(maxSpeed, Math.abs(dx) * 6.5);
        b.vx += (desiredVx - b.vx) * Math.min(1, dt * 12);
        b.x = Math.max(minX, Math.min(maxX, b.x + b.vx * dt));

        // Hit detection (strictly enforce `b.id !== ball.lastHitterId`)
        if (
          rallyPhase === "playing" &&
          b.team === ballSide &&
          b.id !== ball.lastHitterId &&
          (ball.vy > -35 || b.isBlocking)
        ) {
          const hitY = groundY - b.y - 16;
          const dist = Math.hypot(ball.x - b.x, ball.y - hitY);
          if (dist < 18) {
            const isNewSide = ball.lastTouchTeam !== b.team;
            const touches = isNewSide ? 1 : ball.touchesOnSide + 1;
            ball.lastTouchTeam = b.team;
            ball.lastHitterId = b.id;
            ball.touchesOnSide = touches;
            b.armUp = 0.3;

            const teammate = bots.find(
              (mate) => mate.team === b.team && mate.id !== b.id
            );

            // Occasional defensive block bounce right back!
            if (b.isBlocking && Math.random() < 0.35) {
              const dir = b.team === "cyan" ? 1 : -1;
              ball.vx = dir * 115;
              ball.vy = -125;
              ball.isSpiked = true;
              ball.touchesOnSide = 0;
              spawnImpact(ball.x, ball.y, "#FFFFFF", 5);
              continue;
            }

            if (touches === 1 && teammate) {
              // TOUCH 1: Receive -> High pass directly toward teammate!
              const arc = solveArcVelocity(
                ball.x,
                ball.y,
                teammate.x,
                groundY - 22,
                0.62
              );
              ball.vx = arc.vx;
              ball.vy = arc.vy;
              ball.isSpiked = false;
              spawnImpact(
                ball.x,
                ball.y,
                b.team === "cyan" ? TEAM_CYAN : TEAM_GOLD,
                3
              );
            } else if (touches === 2 && teammate && Math.random() < 0.32) {
              // TOUCH 2 (32%): High Set near net for Touch 3 teammate spike!
              const setX = b.team === "cyan" ? netX - 24 : netX + 24;
              const arc = solveArcVelocity(
                ball.x,
                ball.y,
                setX,
                groundY - 34,
                0.55
              );
              ball.vx = arc.vx;
              ball.vy = arc.vy;
              ball.isSpiked = false;
            } else {
              // TOUCH 2 (68%) or TOUCH 3: Jump Spike across the net!
              b.vy = 125;
              const deepTarget = Math.random() < 0.55;
              const destX =
                b.team === "cyan"
                  ? deepTarget
                    ? width * (0.76 + Math.random() * 0.14)
                    : width * (0.56 + Math.random() * 0.12)
                  : deepTarget
                    ? width * (0.1 + Math.random() * 0.14)
                    : width * (0.32 + Math.random() * 0.12);

              const arc = solveArcVelocity(
                ball.x,
                ball.y,
                destX,
                groundY - 14,
                0.52 + Math.random() * 0.18
              );
              ball.vx = arc.vx;
              ball.vy = arc.vy;
              ball.isSpiked = true;
              ball.touchesOnSide = 0; // Reset for opposing team's reception
              spawnImpact(
                ball.x,
                ball.y,
                b.team === "cyan" ? TEAM_CYAN : TEAM_GOLD,
                6
              );
            }
          }
        }
      }
    };

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;

      if (isVisibleRef.current) {
        stepSimulation(dt);
        drawScene(now / 1000);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [isActive]);

  const handleCourtClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!isActive || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    bumpRequestRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  return (
    <div
      ref={containerRef}
      onClick={handleCourtClick}
      title={isActive ? "Click to bump the volleyball" : undefined}
      className={`group relative h-[124px] w-full flex-1 lg:h-[140px] ${
        isActive ? "cursor-pointer" : ""
      }`}
    >
      <canvas
        ref={canvasRef}
        aria-label="Interactive 2v2 pixel bot volleyball match in nocturnal park"
        className="pixelated block h-full w-full"
      />
      {isActive && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1 right-2 font-mono text-[9px] text-[#7B89A6] opacity-0 transition-opacity group-hover:opacity-100"
        >
          click to bump
        </span>
      )}
    </div>
  );
}
