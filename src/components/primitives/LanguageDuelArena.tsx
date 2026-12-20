"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { useMotionPreference } from "@/hooks/useMotionPreference";

interface LanguageDuelArenaProps {
  hoveredLang: "vi" | "en" | null;
  isInView: boolean;
}

type Team = "cyan" | "gold";
type EyeMood = "normal" | "focus" | "recoil" | "blink" | "happy";
type CombatPhase =
  | "FACE_OFF"
  | "DASH_ATTACK"
  | "CLASH_COMBO"
  | "ENERGY_WAVE"
  | "SUPER_CLASH_PREP"
  | "SUPER_CLASH_DASH"
  | "REST_RESET";

type WaveReaction = "cut" | "jump" | "guard";

interface TeamPalette {
  main: string;
  mid: string;
  core: string;
}

const TEAM_COLORS: Record<Team, TeamPalette> = {
  cyan: { main: "#38BDF8", mid: "#7DD3FC", core: "#E0F2FE" },
  gold: { main: "#F59E0B", mid: "#FBBF24", core: "#FEF3C7" },
};

const ARMOR_LIGHT = "#dfe5f1";
const ARMOR_MID = "#8f9bb3";
const VISOR_DARK = "#151a24";
const PIXEL = 3; // 11x12 bot -> 33x36px crisp cyber-pixel unit
const GRAVITY = 720;

interface BotFighter {
  team: Team;
  facing: 1 | -1;
  x: number;
  y: number; // height above groundY (>= 0)
  vx: number;
  vy: number;
  tilt: number;
  scaleX: number;
  scaleY: number;
  swordAngle: number; // relative to facing (+X)
  targetSwordAngle: number;
  bladePower: number; // 0..1.35
  auraTimer: number;
  eyeMood: EyeMood;
  recoilTimer: number;
  blinkTimer: number;
  nextBlinkAt: number;
  afterimageCooldown: number;
  skidSparkCooldown: number;
  emote: "" | "^^" | "!";
  emoteTimer: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  bounce: boolean;
}

interface Afterimage {
  x: number;
  y: number;
  facing: 1 | -1;
  tilt: number;
  swordAngle: number;
  team: Team;
  life: number;
  maxLife: number;
}

interface SlashArc {
  cx: number;
  cy: number;
  radius: number;
  startAngle: number;
  endAngle: number;
  facing: 1 | -1;
  team: Team;
  life: number;
  maxLife: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface StarFlare {
  x: number;
  y: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatTag {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface EnergyWave {
  x: number;
  y: number;
  vx: number;
  dir: 1 | -1;
  team: Team;
  alive: boolean;
}

interface ChargeMote {
  x: number;
  y: number;
  target: Team;
  color: string;
  life: number;
  maxLife: number;
}

interface ArenaState {
  width: number;
  height: number;
  groundY: number;
  left: BotFighter;
  right: BotFighter;
  phase: CombatPhase;
  phaseTimer: number;
  phaseDuration: number;
  roundCount: number;
  beatsLeft: number;
  beatTimer: number;
  beatStage: "windup" | "strike" | "recover";
  beatPattern: 0 | 1 | 2;
  beatAttacker: Team;
  dashMode: "left" | "right" | "both";
  waveShooter: Team;
  waveSubPhase: "hop" | "charge" | "flight" | "resolve";
  waveReaction: WaveReaction;
  waveReacted: boolean;
  hitStopTimer: number;
  shakeTimer: number;
  shakeIntensity: number;
  flashAlpha: number;
  flashX: number;
  flashY: number;
  flashColor: string;
  sparks: Spark[];
  afterimages: Afterimage[];
  slashArcs: SlashArc[];
  shockwaves: Shockwave[];
  starFlares: StarFlare[];
  floatTags: FloatTag[];
  waves: EnergyWave[];
  motes: ChargeMote[];
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function createBot(team: Team, x: number): BotFighter {
  return {
    team,
    facing: team === "cyan" ? 1 : -1,
    x,
    y: 0,
    vx: 0,
    vy: 0,
    tilt: 0,
    scaleX: 1,
    scaleY: 1,
    swordAngle: -0.45,
    targetSwordAngle: -0.45,
    bladePower: 1,
    auraTimer: 0,
    eyeMood: "focus",
    recoilTimer: 0,
    blinkTimer: 0,
    nextBlinkAt: randRange(1.6, 3.6),
    afterimageCooldown: 0,
    skidSparkCooldown: 0,
    emote: "",
    emoteTimer: 0,
  };
}

function getBladeTipLocal(swordAngle: number, bladeLen: number): {
  dx: number;
  dy: number;
} {
  // Shoulder pivot relative to bot foot anchor (x, groundY - y)
  const shoulderX = 3.5 * PIXEL;
  const shoulderY = -3.5 * PIXEL;
  const reach = 2 * PIXEL + bladeLen;
  return {
    dx: shoulderX + Math.cos(swordAngle) * reach,
    dy: shoulderY + Math.sin(swordAngle) * reach,
  };
}

function getBladeTipWorld(bot: BotFighter, groundY: number): {
  x: number;
  y: number;
} {
  const bladeLen = 22 * clamp(bot.bladePower, 0.4, 1.3);
  const local = getBladeTipLocal(bot.swordAngle, bladeLen);
  return {
    x: bot.x + local.dx * bot.facing,
    y: groundY - bot.y + local.dy,
  };
}

function spawnSparks(
  state: ArenaState,
  x: number,
  y: number,
  count: number,
  colors: string[],
  speedMin = 70,
  speedMax = 210,
  bounce = true
) {
  for (let i = 0; i < count; i += 1) {
    if (state.sparks.length >= 90) state.sparks.shift();
    const angle = randRange(-Math.PI * 0.95, Math.PI * 0.15);
    const speed = randRange(speedMin, speedMax);
    state.sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed * (Math.random() < 0.5 ? 1 : -1),
      vy: Math.sin(angle) * speed - randRange(20, 75),
      color: colors[i % colors.length],
      size: Math.random() < 0.3 ? 3 : 2,
      life: 0,
      maxLife: randRange(0.28, 0.56),
      bounce,
    });
  }
}

function spawnFootDust(
  state: ArenaState,
  x: number,
  dir: 1 | -1,
  color: string,
  count = 4
) {
  for (let i = 0; i < count; i += 1) {
    if (state.sparks.length >= 90) state.sparks.shift();
    state.sparks.push({
      x: x + randRange(-6, 6),
      y: state.groundY - randRange(1, 3),
      vx: -dir * randRange(28, 78) + randRange(-15, 15),
      vy: -randRange(18, 52),
      color,
      size: 2,
      life: 0,
      maxLife: randRange(0.2, 0.36),
      bounce: false,
    });
  }
}

function spawnSlashArc(
  state: ArenaState,
  bot: BotFighter,
  startAngle: number,
  endAngle: number,
  radius = 31
) {
  if (state.slashArcs.length >= 8) state.slashArcs.shift();
  state.slashArcs.push({
    cx: bot.x + 3 * PIXEL * bot.facing,
    cy: state.groundY - bot.y - 4.5 * PIXEL,
    radius,
    startAngle,
    endAngle,
    facing: bot.facing,
    team: bot.team,
    life: 0,
    maxLife: 0.16,
  });
}

function spawnTag(
  state: ArenaState,
  x: number,
  y: number,
  text: string,
  color: string
) {
  // Keep floating comic tags uncluttered
  if (state.floatTags.length >= 2) state.floatTags.shift();
  state.floatTags.push({
    x: clamp(x, 34, Math.max(40, state.width - 34)),
    y: clamp(y, 20, state.groundY - 34),
    vy: -26,
    text,
    color,
    life: 0,
    maxLife: 0.48,
  });
}

function triggerClashImpact(
  state: ArenaState,
  x: number,
  y: number,
  options: {
    hitStop?: number;
    shake?: number;
    shakeDur?: number;
    sparks?: number;
    tag?: string;
    tagColor?: string;
    doubleRing?: boolean;
    flash?: boolean;
  } = {}
) {
  const {
    hitStop = 0.052,
    shake = 2.5,
    shakeDur = 0.105,
    sparks = 13,
    tag,
    tagColor = "#E6EDF7",
    doubleRing = false,
    flash = false,
  } = options;

  state.hitStopTimer = Math.max(state.hitStopTimer, hitStop);
  state.shakeTimer = Math.max(state.shakeTimer, shakeDur);
  state.shakeIntensity = Math.max(state.shakeIntensity, shake);

  state.starFlares.push({
    x,
    y,
    size: doubleRing ? 18 : 13,
    color: "#FFFFFF",
    life: 0,
    maxLife: doubleRing ? 0.18 : 0.13,
  });

  state.shockwaves.push({
    x,
    y,
    radius: 3,
    maxRadius: doubleRing ? 44 : 28,
    color: "#FFFFFF",
    life: 0,
    maxLife: doubleRing ? 0.28 : 0.22,
  });

  if (doubleRing) {
    state.shockwaves.push({
      x,
      y,
      radius: 2,
      maxRadius: 56,
      color: TEAM_COLORS.cyan.main,
      life: 0,
      maxLife: 0.34,
    });
    state.shockwaves.push({
      x,
      y,
      radius: 5,
      maxRadius: 36,
      color: TEAM_COLORS.gold.main,
      life: 0,
      maxLife: 0.26,
    });
  }

  if (flash) {
    // Photosensitivity-safe capped soft local flash (alpha <= 0.22)
    state.flashAlpha = 0.22;
    state.flashX = x;
    state.flashY = y;
    state.flashColor = "#E0F2FE";
  }

  spawnSparks(
    state,
    x,
    y,
    sparks,
    ["#FFFFFF", TEAM_COLORS.cyan.main, TEAM_COLORS.gold.main, "#FEF3C7"],
    doubleRing ? 95 : 70,
    doubleRing ? 240 : 185,
    true
  );

  if (tag) {
    spawnTag(state, x, y - 14, tag, tagColor);
  }
}

function drawContactShadow(
  ctx: CanvasRenderingContext2D,
  bot: BotFighter,
  groundY: number
) {
  const heightFactor = clamp(1 - bot.y / 68, 0.32, 1);
  const w = Math.round(9 * PIXEL * heightFactor);
  const h = 3;
  const alpha = 0.65 * heightFactor;
  ctx.fillStyle = `rgba(0, 0, 0, ${alpha.toFixed(2)})`;
  ctx.fillRect(Math.round(bot.x - w / 2), Math.round(groundY - 1), w, h);
}

function drawVisorEyes(
  ctx: CanvasRenderingContext2D,
  mood: EyeMood,
  accent: string
) {
  ctx.fillStyle = accent;
  const p = PIXEL;
  if (mood === "happy") {
    // ^ ^ eyes in 11x12 grid
    ctx.fillRect(-2 * p, -9 * p, p, p);
    ctx.fillRect(2 * p, -9 * p, p, p);
    ctx.fillRect(-3 * p, -8 * p, p, p);
    ctx.fillRect(-1 * p, -8 * p, p, p);
    ctx.fillRect(1 * p, -8 * p, p, p);
    ctx.fillRect(3 * p, -8 * p, p, p);
    return;
  }

  if (mood === "recoil") {
    // > < chevron eyes
    ctx.fillRect(-3 * p, -9 * p, p, p);
    ctx.fillRect(-2 * p, -8 * p, p, p);
    ctx.fillRect(-3 * p, -7 * p, p, p);
    ctx.fillRect(3 * p, -9 * p, p, p);
    ctx.fillRect(2 * p, -8 * p, p, p);
    ctx.fillRect(3 * p, -7 * p, p, p);
    return;
  }

  if (mood === "blink") {
    ctx.fillRect(-3 * p, -8 * p, 2 * p, p);
    ctx.fillRect(2 * p, -8 * p, 2 * p, p);
    return;
  }

  if (mood === "focus") {
    // Sharp slanted combat visor eyes
    ctx.fillRect(-3 * p, -9 * p, p, p);
    ctx.fillRect(-2 * p, -8.5 * p, p, 1.5 * p);
    ctx.fillRect(1.5 * p, -8.5 * p, 1.5 * p, 1.5 * p);
    ctx.fillRect(2.5 * p, -9 * p, p, p);
    return;
  }

  // Normal 2px-tall eyes
  ctx.fillRect(-2.5 * p, -8.5 * p, 1.5 * p, 2 * p);
  ctx.fillRect(1.5 * p, -8.5 * p, 1.5 * p, 2 * p);
}

function drawEnergyBlade(
  ctx: CanvasRenderingContext2D,
  team: Team,
  swordAngle: number,
  bladePower: number,
  elapsedSec: number,
  isGhost: boolean
) {
  const palette = TEAM_COLORS[team];
  const p = PIXEL;
  ctx.save();
  // Pivot at front shoulder
  ctx.translate(Math.round(3.5 * p), Math.round(-3.5 * p));
  ctx.rotate(swordAngle);

  if (isGhost) {
    ctx.fillStyle = palette.main;
    ctx.fillRect(0, -1, 24, 3);
    ctx.restore();
    return;
  }

  // Forearm & hilt
  ctx.fillStyle = ARMOR_MID;
  ctx.fillRect(-1, -1, p + 2, p);
  ctx.fillStyle = ARMOR_LIGHT;
  ctx.fillRect(p, -2, p, p + 1);
  // Crossguard
  ctx.fillStyle = ARMOR_MID;
  ctx.fillRect(2 * p - 1, -p, 3, p * 2);

  if (bladePower > 0.08) {
    const flicker = 0.92 + 0.08 * Math.sin(elapsedSec * 48);
    const bladeLen = Math.round(22 * clamp(bladePower, 0.35, 1.35) * flicker);
    const startX = 2 * p + 2;

    // Outer beam glow
    ctx.fillStyle = palette.main;
    ctx.fillRect(startX, -2, bladeLen, 5);
    ctx.fillRect(startX + bladeLen, -1, 3, 3);

    // Mid bright aura
    ctx.fillStyle = palette.mid;
    ctx.fillRect(startX, -1, bladeLen, 3);

    // Crisp white-hot core
    ctx.fillStyle = palette.core;
    ctx.fillRect(startX, 0, Math.max(4, bladeLen - 1), 1);
  }

  ctx.restore();
}

function drawPixelBotFighter(
  ctx: CanvasRenderingContext2D,
  bot: BotFighter,
  groundY: number,
  elapsedSec: number,
  isGhost = false,
  ghostAlpha = 1
) {
  const palette = TEAM_COLORS[bot.team];
  const p = PIXEL;
  const mood: EyeMood =
    bot.recoilTimer > 0
      ? "recoil"
      : bot.blinkTimer > 0
        ? "blink"
        : bot.eyeMood;

  if (!isGhost) {
    drawContactShadow(ctx, bot, groundY);
  }

  ctx.save();
  if (isGhost) {
    ctx.globalAlpha = ghostAlpha;
  }

  ctx.translate(Math.round(bot.x), Math.round(groundY - bot.y));
  ctx.scale(bot.facing * bot.scaleX, bot.scaleY);
  ctx.rotate(bot.tilt);

  // Subtle vertical aura pulses when hovered or charging
  if (!isGhost && bot.auraTimer > 0) {
    const pulse = 0.16 + 0.14 * Math.sin(elapsedSec * 28);
    ctx.fillStyle =
      bot.team === "cyan"
        ? `rgba(56, 189, 248, ${pulse.toFixed(2)})`
        : `rgba(245, 158, 11, ${pulse.toFixed(2)})`;
    ctx.fillRect(-6 * p, -12 * p, 12 * p, 12 * p);
    ctx.fillStyle = palette.main;
    const h1 = 4 + Math.round(Math.abs(Math.sin(elapsedSec * 24)) * 8);
    ctx.fillRect(-6 * p, -h1 * 2, 2, h1);
    ctx.fillRect(5 * p, -h1 * 2 - 4, 2, h1);
  }

  const running = Math.abs(bot.vx) > 35 && bot.y < 3;
  const stride = running ? Math.round(Math.sin(elapsedSec * 28) * 2) : 0;

  if (isGhost) {
    ctx.fillStyle = palette.main;
    ctx.fillRect(-3.5 * p, -10 * p, 7 * p, 5 * p);
    ctx.fillRect(-3.5 * p, -4 * p, 7 * p, 3 * p);
    ctx.fillRect(-3 * p, -2 * p, 2 * p, 2 * p);
    ctx.fillRect(1 * p, -2 * p, 2 * p, 2 * p);
    drawEnergyBlade(
      ctx,
      bot.team,
      bot.swordAngle,
      bot.bladePower,
      elapsedSec,
      true
    );
    ctx.restore();
    return;
  }

  // Back arm
  ctx.fillStyle = ARMOR_MID;
  ctx.fillRect(-4.5 * p, -4 * p, p, 2 * p);

  // Legs (0..-2p from ground anchor)
  const legLift = bot.y > 4 ? -p : 0;
  ctx.fillStyle = ARMOR_LIGHT;
  ctx.fillRect(-2.5 * p + stride, -2 * p + legLift, p, p);
  ctx.fillRect(1.5 * p - stride, -2 * p + legLift, p, p);
  ctx.fillStyle = ARMOR_MID;
  ctx.fillRect(-3.5 * p + stride, -p + legLift, 2 * p, p);
  ctx.fillRect(1.5 * p - stride, -p + legLift, 2 * p, p);

  // Torso & glowing core
  ctx.fillStyle = ARMOR_LIGHT;
  ctx.fillRect(-3.5 * p, -4 * p, 7 * p, p);
  ctx.fillRect(-2.5 * p, -3 * p, 5 * p, p);
  ctx.fillStyle = palette.main;
  ctx.fillRect(-0.5 * p, -4 * p, p, p);

  // Neck
  ctx.fillStyle = ARMOR_MID;
  ctx.fillRect(-2.5 * p, -5 * p, 5 * p, p);

  // Antenna
  ctx.fillStyle = palette.main;
  ctx.fillRect(-0.5 * p, -12 * p, p, p);
  ctx.fillStyle = ARMOR_MID;
  ctx.fillRect(-0.5 * p, -11 * p, p, p);

  // Head shell (11x12 matching StackMiniBot silhouette)
  ctx.fillStyle = ARMOR_LIGHT;
  ctx.fillRect(-3.5 * p, -10 * p, 7 * p, p);
  ctx.fillRect(-4.5 * p, -9 * p, p, 3 * p);
  ctx.fillRect(3.5 * p, -9 * p, p, 3 * p);
  ctx.fillRect(-3.5 * p, -6 * p, 7 * p, p);

  // Visor & expressive eyes
  ctx.fillStyle = VISOR_DARK;
  ctx.fillRect(-3.5 * p, -9 * p, 7 * p, 3 * p);
  drawVisorEyes(ctx, mood, palette.main);

  // Front Sword Arm + Energy Blade
  drawEnergyBlade(
    ctx,
    bot.team,
    bot.swordAngle,
    bot.bladePower,
    elapsedSec,
    false
  );

  ctx.restore();

  // Mini pixel emote bubble during rest
  if (!isGhost && bot.emote && bot.emoteTimer > 0) {
    const bx = Math.round(bot.x);
    const by = Math.round(groundY - bot.y - 14.5 * p);
    ctx.save();
    ctx.fillStyle = "#0B1120";
    ctx.fillRect(bx - 10, by - 9, 20, 11);
    ctx.strokeStyle = palette.main;
    ctx.lineWidth = 1;
    ctx.strokeRect(bx - 10 + 0.5, by - 9 + 0.5, 19, 10);
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = palette.core;
    ctx.fillText(bot.emote, bx, by - 1);
    ctx.restore();
  }
}

function drawArenaBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  groundY: number
) {
  // Subtle cyber grid & horizon glow inside the duel space
  ctx.fillStyle = "rgba(14, 19, 32, 0.45)";
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "rgba(36, 48, 73, 0.25)";
  for (let gx = 24; gx < width; gx += 32) {
    ctx.fillRect(gx, 0, 1, groundY);
  }
  for (let gy = 24; gy < groundY; gy += 32) {
    ctx.fillRect(0, gy, width, 1);
  }

  // Ground floor trim directly above the card divider
  ctx.fillStyle = "#1E293B";
  ctx.fillRect(0, groundY, width, 2);
  ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
  ctx.fillRect(Math.round(width * 0.12), groundY, Math.round(width * 0.76), 1);
}

function drawVfxLayer(ctx: CanvasRenderingContext2D, state: ArenaState) {
  // 1. Afterimages
  for (const ghost of state.afterimages) {
    const a = clamp(1 - ghost.life / ghost.maxLife, 0, 1) * 0.34;
    const tempBot: BotFighter = {
      ...createBot(ghost.team, ghost.x),
      y: ghost.y,
      facing: ghost.facing,
      tilt: ghost.tilt,
      swordAngle: ghost.swordAngle,
    };
    drawPixelBotFighter(ctx, tempBot, state.groundY, 0, true, a);
  }

  // 2. Charge motes sucking into blades
  for (const m of state.motes) {
    const alpha = clamp(1 - m.life / m.maxLife, 0.1, 1);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = m.color;
    ctx.fillRect(Math.round(m.x) - 1, Math.round(m.y) - 1, 2, 2);
  }
  ctx.globalAlpha = 1;

  // 3. Crescent Slash Arc Smears
  for (const arc of state.slashArcs) {
    const p = arc.life / arc.maxLife;
    const alpha = clamp(1 - p, 0, 1);
    const pal = TEAM_COLORS[arc.team];
    ctx.save();
    ctx.translate(Math.round(arc.cx), Math.round(arc.cy));
    ctx.scale(arc.facing, 1);
    ctx.globalAlpha = alpha * 0.85;
    ctx.strokeStyle = pal.main;
    ctx.lineWidth = Math.max(2, Math.round(6 * (1 - p * 0.6)));
    ctx.beginPath();
    ctx.arc(0, 0, arc.radius, arc.startAngle, arc.endAngle);
    ctx.stroke();

    ctx.strokeStyle = pal.core;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, arc.radius + 1, arc.startAngle + 0.08, arc.endAngle - 0.08);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Crescent Energy Wave Projectiles
  for (const w of state.waves) {
    if (!w.alive) continue;
    const pal = TEAM_COLORS[w.team];
    ctx.save();
    ctx.translate(Math.round(w.x), Math.round(w.y));
    ctx.scale(w.dir, 1);
    ctx.fillStyle = pal.main;
    ctx.fillRect(-4, -17, 6, 34);
    ctx.fillRect(2, -13, 4, 26);
    ctx.fillRect(6, -7, 3, 14);
    ctx.fillStyle = pal.mid;
    ctx.fillRect(-1, -14, 4, 28);
    ctx.fillRect(3, -9, 3, 18);
    ctx.fillStyle = pal.core;
    ctx.fillRect(1, -11, 3, 22);
    ctx.fillRect(4, -5, 2, 10);
    ctx.restore();
  }

  // 5. Shockwave rings
  for (const sw of state.shockwaves) {
    const t = clamp(sw.life / sw.maxLife, 0, 1);
    const r = lerp(sw.radius, sw.maxRadius, 1 - (1 - t) * (1 - t));
    ctx.save();
    ctx.globalAlpha = clamp(1 - t, 0, 1) * 0.8;
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = t < 0.4 ? 2 : 1;
    ctx.beginPath();
    ctx.arc(Math.round(sw.x), Math.round(sw.y), Math.round(r), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 6. 4-Point Impact Star Flares
  for (const st of state.starFlares) {
    const t = clamp(st.life / st.maxLife, 0, 1);
    const s = Math.max(2, Math.round(st.size * (1 - t * 0.45)));
    const sx = Math.round(st.x);
    const sy = Math.round(st.y);
    ctx.save();
    ctx.globalAlpha = clamp(1 - t, 0, 1);
    ctx.fillStyle = st.color;
    ctx.fillRect(sx - s, sy - 1, s * 2, 2);
    ctx.fillRect(sx - 1, sy - s, 2, s * 2);
    const inner = Math.max(2, Math.round(s * 0.45));
    ctx.fillRect(sx - inner, sy - inner, inner * 2, inner * 2);
    ctx.restore();
  }

  // 7. Pixel Sparks & Dust
  for (const sp of state.sparks) {
    const alpha = clamp(1 - sp.life / sp.maxLife, 0, 1);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = sp.color;
    ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size, sp.size);
  }
  ctx.globalAlpha = 1;

  // 8. Soft local radial flash on BÙM! (capped alpha <= 0.22)
  if (state.flashAlpha > 0.005) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.22, state.flashAlpha);
    const grad = ctx.createRadialGradient(
      state.flashX,
      state.flashY,
      4,
      state.flashX,
      state.flashY,
      Math.max(70, state.width * 0.36)
    );
    grad.addColorStop(0, state.flashColor);
    grad.addColorStop(1, "rgba(10, 13, 20, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, state.width, state.height);
    ctx.restore();
  }

  // 9. Floating Comic Pixel Tags
  for (const tag of state.floatTags) {
    const t = clamp(tag.life / tag.maxLife, 0, 1);
    const alpha = t < 0.7 ? 1 : clamp((1 - t) / 0.3, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#090C14";
    ctx.fillText(tag.text, Math.round(tag.x) + 1, Math.round(tag.y) + 1);
    ctx.fillStyle = tag.color;
    ctx.fillText(tag.text, Math.round(tag.x), Math.round(tag.y));
    ctx.restore();
  }
}

function renderArenaScene(
  ctx: CanvasRenderingContext2D,
  state: ArenaState,
  elapsedSec: number
) {
  ctx.clearRect(0, 0, state.width, state.height);

  ctx.save();
  if (state.shakeTimer > 0) {
    const sx = Math.round((Math.random() * 2 - 1) * state.shakeIntensity);
    const sy = Math.round((Math.random() * 2 - 1) * state.shakeIntensity);
    ctx.translate(sx, sy);
  }

  drawArenaBackdrop(ctx, state.width, state.height, state.groundY);
  drawPixelBotFighter(ctx, state.left, state.groundY, elapsedSec);
  drawPixelBotFighter(ctx, state.right, state.groundY, elapsedSec);
  drawVfxLayer(ctx, state);

  ctx.restore();
}

/**
 * Interactive 60fps Canvas cyber-pixel Energy Blade duel arena situated above
 * the `LANGUAGES` list. Honors `fxEnabled` and `prefersReducedMotion`, pauses
 * off-screen via `IntersectionObserver`, and reacts to click + language hover.
 */
export function LanguageDuelArena({
  hoveredLang,
  isInView,
}: LanguageDuelArenaProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hoveredLangRef = useRef<"vi" | "en" | null>(hoveredLang);
  const prevHoveredRef = useRef<"vi" | "en" | null>(null);
  const hoverPulseRef = useRef<"vi" | "en" | null>(null);
  const superClashRequestRef = useRef(false);
  const isViewportVisibleRef = useRef(isInView);

  const { fxEnabled, prefersReducedMotion } = useMotionPreference();
  const motionOn = fxEnabled && !prefersReducedMotion;

  useEffect(() => {
    isViewportVisibleRef.current = isInView;
  }, [isInView]);

  useEffect(() => {
    hoveredLangRef.current = hoveredLang;
    if (hoveredLang && hoveredLang !== prevHoveredRef.current) {
      hoverPulseRef.current = hoveredLang;
    }
    prevHoveredRef.current = hoveredLang;
  }, [hoveredLang]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const getMetrics = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(240, Math.round(rect.width));
      const height = Math.max(120, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = false;
      }
      return { width, height, groundY: height - 5 };
    };

    const initial = getMetrics();
    const state: ArenaState = {
      width: initial.width,
      height: initial.height,
      groundY: initial.groundY,
      left: createBot("cyan", initial.width * 0.24),
      right: createBot("gold", initial.width * 0.76),
      phase: "FACE_OFF",
      phaseTimer: 0,
      phaseDuration: 1.05,
      roundCount: 0,
      beatsLeft: 3,
      beatTimer: 0,
      beatStage: "windup",
      beatPattern: 0,
      beatAttacker: "cyan",
      dashMode: "both",
      waveShooter: "cyan",
      waveSubPhase: "hop",
      waveReaction: "cut",
      waveReacted: false,
      hitStopTimer: 0,
      shakeTimer: 0,
      shakeIntensity: 0,
      flashAlpha: 0,
      flashX: initial.width * 0.5,
      flashY: initial.groundY - 22,
      flashColor: "#E0F2FE",
      sparks: [],
      afterimages: [],
      slashArcs: [],
      shockwaves: [],
      starFlares: [],
      floatTags: [],
      waves: [],
      motes: [],
    };

    const drawStaticStandoff = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const cx = state.width * 0.5;
      state.left.x = cx - 26;
      state.left.y = 0;
      state.left.tilt = 0.08;
      state.left.swordAngle = -0.58;
      state.left.eyeMood = "focus";
      state.left.bladePower = 1;
      state.left.auraTimer = 0;

      state.right.x = cx + 26;
      state.right.y = 0;
      state.right.tilt = 0.08;
      state.right.swordAngle = -0.58;
      state.right.eyeMood = "focus";
      state.right.bladePower = 1;
      state.right.auraTimer = 0;

      state.starFlares = [
        {
          x: cx,
          y: state.groundY - 21,
          size: 8,
          color: "#FFFFFF",
          life: 0,
          maxLife: 1,
        },
      ];
      renderArenaScene(ctx, state, 0);
    };

    if (!motionOn) {
      drawStaticStandoff();
      const ro = new ResizeObserver(() => {
        const m = getMetrics();
        state.width = m.width;
        state.height = m.height;
        state.groundY = m.groundY;
        drawStaticStandoff();
      });
      ro.observe(container);
      return () => ro.disconnect();
    }

    const enterFaceOff = () => {
      state.phase = "FACE_OFF";
      state.phaseTimer = 0;
      state.phaseDuration = randRange(0.9, 1.35);
      state.left.eyeMood = "focus";
      state.right.eyeMood = "focus";
      state.left.targetSwordAngle = -0.42;
      state.right.targetSwordAngle = -0.42;
      state.left.emote = "";
      state.right.emote = "";
    };

    const startComboBeat = () => {
      state.beatStage = "windup";
      state.beatTimer = 0;
      state.beatPattern = Math.floor(Math.random() * 3) as 0 | 1 | 2;
      state.beatAttacker = state.beatAttacker === "cyan" ? "gold" : "cyan";
      const attacker =
        state.beatAttacker === "cyan" ? state.left : state.right;
      const defender =
        state.beatAttacker === "cyan" ? state.right : state.left;

      if (state.beatPattern === 0) {
        attacker.targetSwordAngle = -1.65;
        defender.targetSwordAngle = -1.05;
      } else if (state.beatPattern === 1) {
        attacker.targetSwordAngle = -2.1;
        defender.targetSwordAngle = -1.35;
      } else {
        // Aerial leap slash
        attacker.vy = 235;
        attacker.scaleX = 0.85;
        attacker.scaleY = 1.18;
        attacker.targetSwordAngle = -2.25;
        defender.targetSwordAngle = -0.8;
        spawnFootDust(state, attacker.x, attacker.facing, ARMOR_LIGHT, 4);
      }
    };

    const enterClashCombo = () => {
      state.phase = "CLASH_COMBO";
      state.beatsLeft = 2 + Math.floor(Math.random() * 3); // 2-4 hits
      state.beatAttacker = Math.random() < 0.5 ? "cyan" : "gold";
      startComboBeat();
    };

    const enterEnergyWave = () => {
      state.phase = "ENERGY_WAVE";
      state.phaseTimer = 0;
      state.waveSubPhase = "hop";
      state.waveShooter =
        state.roundCount % 2 === 0 ? "cyan" : "gold";
      const reactions: WaveReaction[] = ["cut", "jump", "guard"];
      state.waveReaction =
        reactions[Math.floor(Math.random() * reactions.length)];
      state.waveReacted = false;

      const shooter =
        state.waveShooter === "cyan" ? state.left : state.right;
      const defender =
        state.waveShooter === "cyan" ? state.right : state.left;
      shooter.vx = -shooter.facing * 205;
      shooter.vy = 115;
      defender.vx = -defender.facing * 150;
      defender.vy = 90;
    };

    const enterSuperClashPrep = () => {
      state.phase = "SUPER_CLASH_PREP";
      state.phaseTimer = 0;
      state.phaseDuration = 0.38;
      state.left.targetSwordAngle = -2.0;
      state.right.targetSwordAngle = -2.0;
      state.left.auraTimer = 0.5;
      state.right.auraTimer = 0.5;
    };

    const triggerSuperBoom = () => {
      const cx = (state.left.x + state.right.x) * 0.5;
      const cy = state.groundY - 22;
      state.left.swordAngle = 0.38;
      state.right.swordAngle = 0.38;
      state.left.targetSwordAngle = 0.55;
      state.right.targetSwordAngle = 0.55;
      spawnSlashArc(state, state.left, -1.7, 0.65, 36);
      spawnSlashArc(state, state.right, -1.7, 0.65, 36);

      triggerClashImpact(state, cx, cy, {
        hitStop: 0.065,
        shake: 3.0,
        shakeDur: 0.13,
        sparks: 24,
        tag: "BÙM!",
        tagColor: "#FBBF24",
        doubleRing: true,
        flash: true,
      });

      state.left.vx = -235;
      state.left.vy = 115;
      state.left.recoilTimer = 0.32;
      state.right.vx = 235;
      state.right.vy = 115;
      state.right.recoilTimer = 0.32;

      state.phase = "REST_RESET";
      state.phaseTimer = 0;
      state.phaseDuration = 1.42;
      state.roundCount += 1;

      if (Math.random() < 0.7) {
        const winner = Math.random() < 0.5 ? state.left : state.right;
        winner.emote = Math.random() < 0.65 ? "^^" : "!";
        winner.emoteTimer = 1.1;
      }
    };

    const stepPhysicsAndVfx = (dt: number) => {
      const leftBound = 24;
      const rightBound = state.width - 24;

      for (const bot of [state.left, state.right]) {
        bot.auraTimer = Math.max(0, bot.auraTimer - dt);
        bot.recoilTimer = Math.max(0, bot.recoilTimer - dt);
        bot.emoteTimer = Math.max(0, bot.emoteTimer - dt);
        bot.afterimageCooldown = Math.max(0, bot.afterimageCooldown - dt);
        bot.skidSparkCooldown = Math.max(0, bot.skidSparkCooldown - dt);

        // Natural eye blink
        bot.nextBlinkAt -= dt;
        if (bot.nextBlinkAt <= 0) {
          bot.blinkTimer = 0.13;
          bot.nextBlinkAt = randRange(2.1, 4.2);
        } else {
          bot.blinkTimer = Math.max(0, bot.blinkTimer - dt);
        }

        // Squash & stretch recovery
        bot.scaleX = lerp(bot.scaleX, 1, Math.min(1, dt * 14));
        bot.scaleY = lerp(bot.scaleY, 1, Math.min(1, dt * 14));
        bot.swordAngle = lerp(
          bot.swordAngle,
          bot.targetSwordAngle,
          Math.min(1, dt * 18)
        );

        // Gravity & ground landing
        if (bot.y > 0 || bot.vy !== 0) {
          bot.vy -= GRAVITY * dt;
          bot.y += bot.vy * dt;
          if (bot.y <= 0) {
            const impactVy = Math.abs(bot.vy);
            bot.y = 0;
            bot.vy = 0;
            if (impactVy > 110) {
              bot.scaleX = 1.18;
              bot.scaleY = 0.84;
              spawnFootDust(state, bot.x, bot.facing, ARMOR_MID, 3);
            }
          }
        }

        bot.x = clamp(bot.x + bot.vx * dt, leftBound, rightBound);
        // Velocity tilt
        const desiredTilt = clamp((bot.vx * bot.facing) / 950, -0.22, 0.24);
        bot.tilt = lerp(bot.tilt, desiredTilt, Math.min(1, dt * 14));

        // Ground friction
        if (bot.y === 0) {
          bot.vx *= Math.pow(0.015, dt);
          if (Math.abs(bot.vx) < 4) bot.vx = 0;
        }

        // Afterimages when moving fast
        if (Math.abs(bot.vx) > 185 && bot.afterimageCooldown <= 0) {
          bot.afterimageCooldown = 0.045;
          if (state.afterimages.length >= 12) state.afterimages.shift();
          state.afterimages.push({
            x: bot.x,
            y: bot.y,
            facing: bot.facing,
            tilt: bot.tilt,
            swordAngle: bot.swordAngle,
            team: bot.team,
            life: 0,
            maxLife: 0.19,
          });
        }

        // Heel friction sparks when sliding backward fast on ground
        if (
          bot.y === 0 &&
          bot.vx * bot.facing < -85 &&
          bot.skidSparkCooldown <= 0
        ) {
          bot.skidSparkCooldown = 0.055;
          spawnSparks(
            state,
            bot.x - bot.facing * 5,
            state.groundY - 2,
            2,
            ["#FFFFFF", TEAM_COLORS[bot.team].main],
            25,
            65,
            false
          );
        }
      }

      // Sparks physics + bounce on groundY
      for (let i = state.sparks.length - 1; i >= 0; i -= 1) {
        const sp = state.sparks[i];
        sp.life += dt;
        sp.vy += 420 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        if (sp.bounce && sp.y >= state.groundY - 2) {
          sp.y = state.groundY - 2;
          sp.vy = -Math.abs(sp.vy) * 0.44;
          sp.vx *= 0.72;
        }
        if (sp.life >= sp.maxLife) state.sparks.splice(i, 1);
      }

      for (let i = state.afterimages.length - 1; i >= 0; i -= 1) {
        state.afterimages[i].life += dt;
        if (state.afterimages[i].life >= state.afterimages[i].maxLife) {
          state.afterimages.splice(i, 1);
        }
      }

      for (let i = state.slashArcs.length - 1; i >= 0; i -= 1) {
        state.slashArcs[i].life += dt;
        if (state.slashArcs[i].life >= state.slashArcs[i].maxLife) {
          state.slashArcs.splice(i, 1);
        }
      }

      for (let i = state.shockwaves.length - 1; i >= 0; i -= 1) {
        state.shockwaves[i].life += dt;
        if (state.shockwaves[i].life >= state.shockwaves[i].maxLife) {
          state.shockwaves.splice(i, 1);
        }
      }

      for (let i = state.starFlares.length - 1; i >= 0; i -= 1) {
        state.starFlares[i].life += dt;
        if (state.starFlares[i].life >= state.starFlares[i].maxLife) {
          state.starFlares.splice(i, 1);
        }
      }

      for (let i = state.floatTags.length - 1; i >= 0; i -= 1) {
        const tag = state.floatTags[i];
        tag.life += dt;
        tag.y += tag.vy * dt;
        tag.vy *= Math.pow(0.25, dt);
        if (tag.life >= tag.maxLife) state.floatTags.splice(i, 1);
      }

      for (let i = state.motes.length - 1; i >= 0; i -= 1) {
        const m = state.motes[i];
        m.life += dt;
        const owner = m.target === "cyan" ? state.left : state.right;
        const tip = getBladeTipWorld(owner, state.groundY);
        m.x = lerp(m.x, tip.x, Math.min(1, dt * 11));
        m.y = lerp(m.y, tip.y, Math.min(1, dt * 11));
        if (m.life >= m.maxLife) state.motes.splice(i, 1);
      }

      for (let i = state.waves.length - 1; i >= 0; i -= 1) {
        const w = state.waves[i];
        w.x += w.vx * dt;
        if (!w.alive || w.x < -20 || w.x > state.width + 20) {
          state.waves.splice(i, 1);
        }
      }
    };

    const stepCombat = (dt: number) => {
      // Handle language hover aura & warm-up slash
      if (hoverPulseRef.current) {
        const lang = hoverPulseRef.current;
        hoverPulseRef.current = null;
        const bot = lang === "vi" ? state.left : state.right;
        bot.auraTimer = 0.9;
        bot.bladePower = 1.2;
        if (
          state.phase === "FACE_OFF" ||
          state.phase === "REST_RESET" ||
          state.phase === "CLASH_COMBO"
        ) {
          bot.swordAngle = -1.6;
          bot.targetSwordAngle = 0.25;
          spawnSlashArc(state, bot, -1.5, 0.35, 29);
          const tip = getBladeTipWorld(bot, state.groundY);
          spawnSparks(
            state,
            tip.x,
            tip.y,
            5,
            ["#FFFFFF", TEAM_COLORS[bot.team].main],
            45,
            115,
            false
          );
        }
      }

      if (hoveredLangRef.current === "vi") {
        state.left.auraTimer = Math.max(state.left.auraTimer, 0.12);
      } else if (hoveredLangRef.current === "en") {
        state.right.auraTimer = Math.max(state.right.auraTimer, 0.12);
      }

      // Click-triggered immediate SUPER CLASH
      if (superClashRequestRef.current) {
        superClashRequestRef.current = false;
        state.waves = [];
        const dist = Math.abs(state.right.x - state.left.x);
        if (dist <= 74) {
          triggerSuperBoom();
        } else {
          state.phase = "SUPER_CLASH_DASH";
          state.phaseTimer = 0;
          state.left.auraTimer = 0.45;
          state.right.auraTimer = 0.45;
          state.left.targetSwordAngle = -1.8;
          state.right.targetSwordAngle = -1.8;
          spawnFootDust(state, state.left.x, 1, TEAM_COLORS.cyan.main, 4);
          spawnFootDust(state, state.right.x, -1, TEAM_COLORS.gold.main, 4);
        }
        return;
      }

      const leftHome = state.width * 0.22;
      const rightHome = state.width * 0.78;
      const centerX = state.width * 0.5;

      state.phaseTimer += dt;

      if (state.phase === "FACE_OFF") {
        state.left.x = lerp(state.left.x, leftHome, Math.min(1, dt * 6));
        state.right.x = lerp(state.right.x, rightHome, Math.min(1, dt * 6));
        // Ignition flicker on startup
        if (state.phaseTimer < 0.28) {
          state.left.bladePower = Math.random() < 0.35 ? 0.45 : 1.05;
          state.right.bladePower = Math.random() < 0.35 ? 0.45 : 1.05;
        } else {
          state.left.bladePower = 1;
          state.right.bladePower = 1;
          // Occasional tiny electric blade spark
          if (Math.random() < dt * 2.5) {
            const b = Math.random() < 0.5 ? state.left : state.right;
            const tip = getBladeTipWorld(b, state.groundY);
            spawnSparks(
              state,
              tip.x,
              tip.y,
              1,
              ["#FFFFFF", TEAM_COLORS[b.team].main],
              20,
              55,
              false
            );
          }
        }

        if (state.phaseTimer >= state.phaseDuration) {
          state.phase = "DASH_ATTACK";
          state.phaseTimer = 0;
          const modes: Array<"left" | "right" | "both"> = [
            "both",
            "left",
            "right",
          ];
          state.dashMode = modes[Math.floor(Math.random() * modes.length)];
          spawnFootDust(state, state.left.x, 1, TEAM_COLORS.cyan.main, 4);
          spawnFootDust(state, state.right.x, -1, TEAM_COLORS.gold.main, 4);
        }
        return;
      }

      if (state.phase === "DASH_ATTACK") {
        if (state.dashMode === "both" || state.dashMode === "left") {
          state.left.vx = 340;
          state.left.targetSwordAngle = -1.3;
        } else {
          state.left.vx = 180;
          state.left.targetSwordAngle = -0.8;
        }
        if (state.dashMode === "both" || state.dashMode === "right") {
          state.right.vx = -340;
          state.right.targetSwordAngle = -1.3;
        } else {
          state.right.vx = -180;
          state.right.targetSwordAngle = -0.8;
        }

        if (
          Math.abs(state.right.x - state.left.x) <= 50 ||
          state.phaseTimer >= 0.55
        ) {
          state.left.vx = 0;
          state.right.vx = 0;
          enterClashCombo();
        }
        return;
      }

      if (state.phase === "CLASH_COMBO") {
        // Keep fighters hovering near center exchange distance
        const gap = state.right.x - state.left.x;
        if (gap > 52) {
          state.left.x += (gap - 48) * Math.min(1, dt * 8) * 0.5;
          state.right.x -= (gap - 48) * Math.min(1, dt * 8) * 0.5;
        } else if (gap < 36) {
          state.left.x -= 22 * dt;
          state.right.x += 22 * dt;
        }

        state.beatTimer += dt;
        const attacker =
          state.beatAttacker === "cyan" ? state.left : state.right;
        const defender =
          state.beatAttacker === "cyan" ? state.right : state.left;

        if (state.beatStage === "windup" && state.beatTimer >= 0.14) {
          state.beatStage = "strike";
          state.beatTimer = 0;

          if (state.beatPattern === 0) {
            attacker.swordAngle = -1.5;
            attacker.targetSwordAngle = 0.35;
            defender.targetSwordAngle = -0.75;
            spawnSlashArc(state, attacker, -1.55, 0.45, 31);
          } else if (state.beatPattern === 1) {
            attacker.swordAngle = -2.0;
            attacker.targetSwordAngle = 0.5;
            defender.targetSwordAngle = -1.1;
            spawnSlashArc(state, attacker, -1.9, 0.55, 33);
          } else {
            attacker.swordAngle = -2.1;
            attacker.targetSwordAngle = 0.4;
            defender.targetSwordAngle = -0.95;
            spawnSlashArc(state, attacker, -2.0, 0.45, 34);
          }
        } else if (state.beatStage === "strike" && state.beatTimer >= 0.08) {
          state.beatStage = "recover";
          state.beatTimer = 0;

          const clashX = (attacker.x + defender.x) * 0.5;
          const clashY =
            state.groundY -
            Math.max(attacker.y, defender.y) * 0.5 -
            22;
          const tags = ["CLANG!", "PARRY!", "ZAP!", "CHÍU!"];
          const chosenTag =
            state.beatsLeft === 1 || Math.random() < 0.72
              ? tags[Math.floor(Math.random() * tags.length)]
              : undefined;

          triggerClashImpact(state, clashX, clashY, {
            hitStop: randRange(0.042, 0.062),
            shake: 2.3,
            shakeDur: 0.1,
            sparks: 10 + Math.floor(Math.random() * 6),
            tag: chosenTag,
            tagColor: TEAM_COLORS[attacker.team].core,
          });

          attacker.vx = -attacker.facing * 52;
          defender.vx = -defender.facing * 82;
          defender.recoilTimer = 0.18;
        } else if (state.beatStage === "recover" && state.beatTimer >= 0.14) {
          state.beatsLeft -= 1;
          if (state.beatsLeft > 0) {
            startComboBeat();
          } else if (state.roundCount % 2 === 0 || Math.random() < 0.6) {
            enterEnergyWave();
          } else {
            enterSuperClashPrep();
          }
        }
        return;
      }

      if (state.phase === "ENERGY_WAVE") {
        const shooter =
          state.waveShooter === "cyan" ? state.left : state.right;
        const defender =
          state.waveShooter === "cyan" ? state.right : state.left;

        if (state.waveSubPhase === "hop") {
          shooter.targetSwordAngle = -1.9;
          defender.targetSwordAngle = -0.5;
          if (state.phaseTimer >= 0.28) {
            state.waveSubPhase = "charge";
            state.phaseTimer = 0;
            shooter.auraTimer = 0.42;
            shooter.bladePower = 1.3;
          }
        } else if (state.waveSubPhase === "charge") {
          // Draw inward charge motes toward shooter's blade
          if (Math.random() < dt * 36) {
            const tip = getBladeTipWorld(shooter, state.groundY);
            const angle = randRange(0, Math.PI * 2);
            const dist = randRange(16, 30);
            state.motes.push({
              x: tip.x + Math.cos(angle) * dist,
              y: tip.y + Math.sin(angle) * dist,
              target: shooter.team,
              color: TEAM_COLORS[shooter.team].mid,
              life: 0,
              maxLife: 0.22,
            });
          }

          if (state.phaseTimer >= 0.35) {
            state.waveSubPhase = "flight";
            state.phaseTimer = 0;
            shooter.bladePower = 1;
            shooter.swordAngle = -1.6;
            shooter.targetSwordAngle = 0.35;
            spawnSlashArc(state, shooter, -1.7, 0.5, 34);
            spawnTag(
              state,
              shooter.x + shooter.facing * 18,
              state.groundY - 40,
              "CHÍU!",
              TEAM_COLORS[shooter.team].main
            );
            state.waves.push({
              x: shooter.x + shooter.facing * 24,
              y: state.groundY - 20,
              vx: shooter.facing * 270,
              dir: shooter.facing,
              team: shooter.team,
              alive: true,
            });
          }
        } else if (state.waveSubPhase === "flight") {
          const wave = state.waves[0];
          if (wave && wave.alive) {
            const dist = Math.abs(wave.x - defender.x);

            if (state.waveReaction === "cut" && !state.waveReacted && dist < 56) {
              state.waveReacted = true;
              defender.vx = defender.facing * 165;
              defender.swordAngle = -1.8;
              defender.targetSwordAngle = 0.45;
              spawnSlashArc(state, defender, -1.7, 0.5, 32);
            } else if (
              state.waveReaction === "cut" &&
              state.waveReacted &&
              dist < 26
            ) {
              wave.alive = false;
              triggerClashImpact(state, wave.x, wave.y, {
                hitStop: 0.048,
                shake: 2.5,
                shakeDur: 0.11,
                sparks: 18,
                tag: "CHÍU!",
                tagColor: TEAM_COLORS[defender.team].core,
              });
              state.waveSubPhase = "resolve";
              state.phaseTimer = 0;
            } else if (
              state.waveReaction === "jump" &&
              !state.waveReacted &&
              dist < 72
            ) {
              state.waveReacted = true;
              defender.vy = 265;
              defender.vx = defender.facing * 75;
              defender.scaleX = 0.85;
              defender.scaleY = 1.2;
              defender.targetSwordAngle = -1.3;
              spawnFootDust(state, defender.x, defender.facing, ARMOR_LIGHT, 4);
            } else if (
              state.waveReaction === "guard" &&
              !state.waveReacted &&
              dist < 64
            ) {
              state.waveReacted = true;
              defender.targetSwordAngle = -1.15;
            } else if (
              state.waveReaction === "guard" &&
              state.waveReacted &&
              dist < 22
            ) {
              wave.alive = false;
              defender.vx = -defender.facing * 225;
              defender.recoilTimer = 0.28;
              triggerClashImpact(state, wave.x, wave.y, {
                hitStop: 0.05,
                shake: 2.6,
                shakeDur: 0.11,
                sparks: 14,
                tag: "PARRY!",
                tagColor: "#E6EDF7",
              });
              state.waveSubPhase = "resolve";
              state.phaseTimer = 0;
            }
          } else if (state.phaseTimer >= 0.45) {
            state.waveSubPhase = "resolve";
            state.phaseTimer = 0;
          }
        } else if (state.phaseTimer >= 0.42) {
          enterSuperClashPrep();
        }
        return;
      }

      if (state.phase === "SUPER_CLASH_PREP") {
        state.left.x = lerp(state.left.x, leftHome, Math.min(1, dt * 8));
        state.right.x = lerp(state.right.x, rightHome, Math.min(1, dt * 8));
        state.left.scaleY = 0.88;
        state.right.scaleY = 0.88;
        state.left.bladePower = 1.28;
        state.right.bladePower = 1.28;

        if (Math.random() < dt * 40) {
          for (const b of [state.left, state.right]) {
            const tip = getBladeTipWorld(b, state.groundY);
            const a = randRange(0, Math.PI * 2);
            const d = randRange(16, 28);
            state.motes.push({
              x: tip.x + Math.cos(a) * d,
              y: tip.y + Math.sin(a) * d,
              target: b.team,
              color: TEAM_COLORS[b.team].mid,
              life: 0,
              maxLife: 0.2,
            });
          }
        }

        if (state.phaseTimer >= state.phaseDuration) {
          state.phase = "SUPER_CLASH_DASH";
          state.phaseTimer = 0;
          spawnFootDust(state, state.left.x, 1, TEAM_COLORS.cyan.main, 5);
          spawnFootDust(state, state.right.x, -1, TEAM_COLORS.gold.main, 5);
        }
        return;
      }

      if (state.phase === "SUPER_CLASH_DASH") {
        state.left.vx = 430;
        state.right.vx = -430;
        state.left.targetSwordAngle = -1.75;
        state.right.targetSwordAngle = -1.75;
        if (
          Math.abs(state.right.x - state.left.x) <= 44 ||
          state.left.x >= centerX - 18 ||
          state.phaseTimer >= 0.45
        ) {
          triggerSuperBoom();
        }
        return;
      }

      if (state.phase === "REST_RESET") {
        state.left.bladePower = 0.85;
        state.right.bladePower = 0.85;
        state.left.targetSwordAngle = 0.65;
        state.right.targetSwordAngle = 0.65;
        state.left.eyeMood = state.left.emote === "^^" ? "happy" : "normal";
        state.right.eyeMood = state.right.emote === "^^" ? "happy" : "normal";

        if (state.phaseTimer >= state.phaseDuration) {
          enterFaceOff();
        }
      }
    };

    const ro = new ResizeObserver(() => {
      const m = getMetrics();
      const prevW = state.width || m.width;
      const ratio = m.width / prevW;
      state.width = m.width;
      state.height = m.height;
      state.groundY = m.groundY;
      state.left.x = clamp(state.left.x * ratio, 24, m.width - 24);
      state.right.x = clamp(state.right.x * ratio, 24, m.width - 24);
    });
    ro.observe(container);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      if (!isViewportVisibleRef.current) {
        rafId = 0;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;

      state.shakeTimer = Math.max(0, state.shakeTimer - dt);
      state.flashAlpha = Math.max(0, state.flashAlpha - dt * 1.15);

      if (state.hitStopTimer > 0) {
        state.hitStopTimer = Math.max(0, state.hitStopTimer - dt);
      } else {
        stepCombat(dt);
        stepPhysicsAndVfx(dt);
      }

      const ctx = canvas.getContext("2d");
      if (ctx) {
        renderArenaScene(ctx, state, now / 1000);
      }

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && isViewportVisibleRef.current) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        isViewportVisibleRef.current = visible;
        if (visible) {
          startLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    if (isViewportVisibleRef.current) {
      startLoop();
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [motionOn]);

  const handleTriggerSuperClash = () => {
    if (!motionOn) return;
    superClashRequestRef.current = true;
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!motionOn) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      superClashRequestRef.current = true;
    }
  };

  return (
    <div
      ref={containerRef}
      role={motionOn ? "button" : undefined}
      tabIndex={motionOn ? 0 : undefined}
      onClick={handleTriggerSuperClash}
      onKeyDown={handleKeyDown}
      aria-label={
        motionOn
          ? "Energy blade pixel bot duel arena — click or press Enter to trigger super clash"
          : "Energy blade pixel bot standoff"
      }
      title={motionOn ? "Click for Super Clash!" : undefined}
      className={`group relative mb-6 h-[132px] w-full overflow-hidden border-b border-[#243049] sm:h-[155px] lg:h-[168px] ${
        motionOn
          ? "cursor-pointer focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
          : ""
      }`}
    >
      <canvas
        ref={canvasRef}
        className="pixelated block h-full w-full"
        aria-hidden="true"
      />
      {motionOn && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1.5 right-2 font-mono text-[9px] tracking-wider text-[#7B89A6] opacity-0 transition-opacity group-hover:opacity-100"
        >
          DUEL // CLICK
        </span>
      )}
    </div>
  );
}
