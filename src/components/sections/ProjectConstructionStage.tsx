"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { motion, useInView } from "motion/react";
import type { ProjectRecord } from "@/lib/projects";
import { withBasePath } from "@/lib/assets";
import { useMotionPreference } from "@/hooks/useMotionPreference";

interface ProjectConstructionStageProps {
  project: ProjectRecord;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

const SPARK_COLORS = ["#FACC15", "#F59E0B", "#FFFFFF", "#38BDF8"] as const;

/**
 * Fallback mini UI mockup for Fire Safety Facility Management System (G1.8)
 * when `project.previewImage` is not yet provided.
 */
function ProjectUiMockup({ project }: { project: ProjectRecord }) {
  if (project.id === "project-02" || project.title.toLowerCase() === "finora") {
    return (
      <div className="flex h-full w-full flex-col bg-[#0B1120] p-2.5 font-mono text-[9px] text-[#E6EDF7]">
        {/* Mini App Topbar */}
        <div className="mb-2 flex items-center justify-between border-b border-[#243049] pb-1.5">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 bg-[#38BDF8]" />
            <span className="font-bold tracking-wider text-[#E6EDF7]">
              FINORA // ANDROID APP
            </span>
          </div>
          <span className="bg-[#1E2942] px-1.5 py-0.5 text-[8px] text-[#FBBF24]">
            MVVM · COMPOSE
          </span>
        </div>

        {/* Main Split: Kotlin/Compose App Layers & Firestore ERD */}
        <div className="grid flex-1 grid-cols-12 gap-2">
          <div className="col-span-6 flex flex-col justify-between border border-[#243049] bg-[#090C14] p-2">
            <div>
              <div className="mb-1.5 text-[8px] font-semibold text-[#FBBF24]">
                ARCHITECTURE
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between bg-[#141B2D] px-1.5 py-1">
                  <span className="text-[#9AA8C2]">ui/</span>
                  <span className="text-[#38BDF8]">Compose M3</span>
                </div>
                <div className="flex items-center justify-between bg-[#141B2D] px-1.5 py-1">
                  <span className="text-[#9AA8C2]">data/</span>
                  <span className="text-[#38BDF8]">WriteBatch</span>
                </div>
                <div className="flex items-center justify-between bg-[#141B2D] px-1.5 py-1">
                  <span className="text-[#9AA8C2]">auth/</span>
                  <span className="text-[#FBBF24]">Firebase</span>
                </div>
              </div>
            </div>

            <div className="mt-2 border-t border-[#243049] pt-1 text-[8px] text-[#7B89A6]">
              {project.weeksLogged}W LOG · KOTLIN
            </div>
          </div>

          <div className="pixel-grid-overlay relative col-span-6 overflow-hidden border border-[#243049] bg-[#090C14] p-2">
            <div className="text-[8px] text-[#7B89A6]">FIRESTORE ERD</div>
            <svg
              viewBox="0 0 120 74"
              className="mt-1 h-full w-full"
              aria-hidden="true"
            >
              <rect x="38" y="4" width="44" height="14" fill="#141B2D" stroke="#38BDF8" strokeWidth="1.2" />
              <text x="60" y="13" fill="#E6EDF7" fontSize="6.5" fontFamily="monospace" textAnchor="middle">USER</text>
              <path d="M60 18 L60 28 M20 28 L100 28 M20 28 L20 36 M60 28 L60 36 M100 28 L100 36" stroke="#38BDF8" strokeWidth="1.2" fill="none" />
              <rect x="4" y="36" width="32" height="14" fill="#141B2D" stroke="#FBBF24" strokeWidth="1.2" />
              <text x="20" y="45" fill="#FBBF24" fontSize="5.8" fontFamily="monospace" textAnchor="middle">WALLET</text>
              <rect x="42" y="36" width="36" height="14" fill="#141B2D" stroke="#38BDF8" strokeWidth="1.2" />
              <text x="60" y="45" fill="#38BDF8" fontSize="5.8" fontFamily="monospace" textAnchor="middle">TX_LOG</text>
              <rect x="84" y="36" width="32" height="14" fill="#141B2D" stroke="#FBBF24" strokeWidth="1.2" />
              <text x="100" y="45" fill="#FBBF24" fontSize="5.8" fontFamily="monospace" textAnchor="middle">BUDGET</text>
              <text x="8" y="64" fill="#9AA8C2" fontSize="6.5" fontFamily="monospace">
                5 ENTITIES · 6 UC
              </text>
            </svg>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col bg-[#0B1120] p-2.5 font-mono text-[9px] text-[#E6EDF7]">
      {/* Mini App Topbar */}
      <div className="mb-2 flex items-center justify-between border-b border-[#243049] pb-1.5">
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 bg-[#38BDF8]" />
          <span className="font-bold tracking-wider text-[#E6EDF7]">
            SAFEFIRE GIS // MONOREPO
          </span>
        </div>
        <span className="bg-[#1E2942] px-1.5 py-0.5 text-[8px] text-[#38BDF8]">
          4 MODULES
        </span>
      </div>

      {/* Main Split: Real Monorepo Services & Spatial Database */}
      <div className="grid flex-1 grid-cols-12 gap-2">
        {/* Left: Real Services in Safefire-gis */}
        <div className="col-span-6 flex flex-col justify-between border border-[#243049] bg-[#090C14] p-2">
          <div>
            <div className="mb-1.5 text-[8px] font-semibold text-[#FBBF24]">
              CODEBASE STRUCTURE
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between bg-[#141B2D] px-1.5 py-1">
                <span className="text-[#9AA8C2]">backend/</span>
                <span className="text-[#38BDF8]">Spring 4.2</span>
              </div>
              <div className="flex items-center justify-between bg-[#141B2D] px-1.5 py-1">
                <span className="text-[#9AA8C2]">web/</span>
                <span className="text-[#38BDF8]">Next 16</span>
              </div>
              <div className="flex items-center justify-between bg-[#141B2D] px-1.5 py-1">
                <span className="text-[#9AA8C2]">mobile/</span>
                <span className="text-[#FBBF24]">Flutter</span>
              </div>
            </div>
          </div>

          <div className="mt-2 border-t border-[#243049] pt-1 text-[8px] text-[#7B89A6]">
            {project.weeksLogged}W LOG · DOCKER
          </div>
        </div>

        {/* Right: Real Infra & PostGIS SRID 4326 */}
        <div className="pixel-grid-overlay relative col-span-6 overflow-hidden border border-[#243049] bg-[#090C14] p-2">
          <div className="text-[8px] text-[#7B89A6]">POSTGIS · MINIO</div>
          <svg
            viewBox="0 0 120 74"
            className="mt-1 h-full w-full"
            aria-hidden="true"
          >
            <path
              d="M6 18 L112 18 M24 6 L24 68 M66 6 L66 68 M6 48 L112 48"
              stroke="#1E2942"
              strokeWidth="2"
              fill="none"
            />
            <rect x="21" y="15" width="6" height="6" fill="#38BDF8" />
            <rect x="63" y="45" width="6" height="6" fill="#FBBF24" />
            <rect x="86" y="24" width="6" height="6" fill="#38BDF8" />
            <text x="8" y="64" fill="#9AA8C2" fontSize="7" fontFamily="monospace">
              SRID 4326 · S3
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive Construction Stage preview for project cards.
 * - Completed projects render cleanly with a subtle DEPLOYED badge.
 * - In-progress projects feature pixel scaffolding, overhead crane, blueprint progress
 *   overlay, physics-based Hammer & Welder bots, micro-shake on strike, and 60fps canvas sparks.
 */
export function ProjectConstructionStage({
  project,
}: ProjectConstructionStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const sparkCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<SparkParticle[]>([]);
  const rafRef = useRef<number | null>(null);

  const isInView = useInView(stageRef, { amount: 0.2 });
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();
  const animate =
    fxEnabled &&
    !prefersReducedMotion &&
    isInView &&
    project.constructionState === "in-progress";

  const [imgError, setImgError] = useState(false);
  const [shakeTick, setShakeTick] = useState(0);
  const [hammerStep, setHammerStep] = useState<"ready" | "windup" | "strike">(
    "ready"
  );
  const [weldActive, setWeldActive] = useState(false);
  const [clankBadge, setClankBadge] = useState<{ id: number; label: string } | null>(
    null
  );

  // Spawn 60fps canvas spark burst at normalized stage coordinates
  const emitSparks = useCallback(
    (xPx: number, yPx: number, count: number, biasUp = true) => {
      if (!fxEnabled || prefersReducedMotion) return;
      for (let i = 0; i < count; i += 1) {
        const angle = biasUp
          ? -Math.PI * (0.15 + Math.random() * 0.7)
          : Math.PI * (0.2 + Math.random() * 0.6);
        const speed = 1.4 + Math.random() * 2.8;
        sparksRef.current.push({
          x: xPx,
          y: yPx,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (biasUp ? 0.9 : 0),
          size: Math.random() > 0.45 ? 3 : 2,
          color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
          life: 0,
          maxLife: 22 + Math.floor(Math.random() * 14),
        });
      }
    },
    [fxEnabled, prefersReducedMotion]
  );

  // 60fps particle physics loop (gravity + fade) only running while active
  useEffect(() => {
    const canvas = sparkCanvasRef.current;
    const container = stageRef.current;
    if (!canvas || !container || !animate) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      sparksRef.current = [];
      const ctx = canvas?.getContext("2d");
      if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width));
      canvas.height = Math.max(1, Math.floor(rect.height));
    };
    syncSize();

    const tick = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const alive: SparkParticle[] = [];
      for (const p of sparksRef.current) {
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16; // Gravity
        if (p.life < p.maxLife) {
          ctx.globalAlpha = 1 - p.life / p.maxLife;
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
          alive.push(p);
        }
      }
      ctx.globalAlpha = 1;
      sparksRef.current = alive;
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    window.addEventListener("resize", syncSize);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", syncSize);
    };
  }, [animate]);

  // Hammer Bot realistic Anticipation -> Strike -> Recoil -> Rest cycle
  useEffect(() => {
    if (!animate) return;
    let alive = true;
    const timers: number[] = [];

    const runStrikeCycle = () => {
      if (!alive) return;
      setHammerStep("windup");

      timers.push(
        window.setTimeout(() => {
          if (!alive) return;
          setHammerStep("strike");
          setShakeTick((n) => n + 1);

          const canvas = sparkCanvasRef.current;
          if (canvas) {
            emitSparks(canvas.width * 0.17, canvas.height * 0.68, 6, true);
          }

          if (Math.random() < 0.45) {
            const labels = ["CLANK", "FIX", "+1"];
            const label = labels[Math.floor(Math.random() * labels.length)];
            const id = Date.now();
            setClankBadge({ id, label });
            timers.push(
              window.setTimeout(() => {
                if (alive) setClankBadge(null);
              }, 620)
            );
          }

          timers.push(
            window.setTimeout(() => {
              if (!alive) return;
              setHammerStep("ready");
              const restDelay = 700 + Math.random() * 850;
              timers.push(window.setTimeout(runStrikeCycle, restDelay));
            }, 130)
          );
        }, 180)
      );
    };

    timers.push(window.setTimeout(runStrikeCycle, 400));
    return () => {
      alive = false;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [animate, emitSparks]);

  // Welder Bot irregular arc burst (0.5s burst -> 1.6s rest)
  useEffect(() => {
    if (!animate) return;
    let alive = true;
    const timers: number[] = [];

    const runWeldBurst = () => {
      if (!alive) return;
      setWeldActive(true);
      const canvas = sparkCanvasRef.current;
      if (canvas) {
        emitSparks(canvas.width * 0.82, canvas.height * 0.34, 4, false);
      }

      timers.push(
        window.setTimeout(() => {
          if (!alive) return;
          setWeldActive(false);
          timers.push(
            window.setTimeout(runWeldBurst, 1400 + Math.random() * 900)
          );
        }, 520)
      );
    };

    timers.push(window.setTimeout(runWeldBurst, 900));
    return () => {
      alive = false;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [animate, emitSparks]);

  const handleStageClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!animate || !stageRef.current) return;
    e.stopPropagation();
    const rect = stageRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    emitSparks(clickX, clickY, 10, true);
    setShakeTick((n) => n + 1);
  };

  // Completed project state: clean finished display without scaffolding
  if (project.constructionState === "completed") {
    return (
      <div className="relative flex min-h-[248px] flex-col justify-between overflow-hidden border-2 border-[#38BDF8]/60 bg-[#090C14] p-3">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px]">
          <span className="text-[#38BDF8]">BUILD // {project.id}</span>
          <span className="border border-[#38BDF8] bg-[#38BDF8]/15 px-2 py-0.5 font-bold text-[#38BDF8]">
            DEPLOYED
          </span>
        </div>
        <div className="relative flex-1 overflow-hidden border border-[#243049]">
          {project.previewImage && !imgError ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={withBasePath(project.previewImage)}
              alt={`${project.title} preview`}
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <ProjectUiMockup project={project} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      onClick={handleStageClick}
      role="button"
      tabIndex={0}
      aria-label={`Interactive construction stage for ${project.title}. Click to trigger builder strike sparks.`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (animate && sparkCanvasRef.current) {
            emitSparks(
              sparkCanvasRef.current.width * 0.5,
              sparkCanvasRef.current.height * 0.5,
              8,
              true
            );
            setShakeTick((n) => n + 1);
          }
        }
      }}
      data-asset-todo={`TODO(asset): optional screenshot at public/images/${project.id}-thumb.png`}
      className="relative flex min-h-[256px] cursor-crosshair flex-col justify-between overflow-hidden border-2 border-[#243049] bg-[#060911] p-3 select-none focus-visible:border-[#38BDF8]"
    >
      {/* Top Overhead Crane Beam + Hanging UI Block */}
      <div className="relative z-10 mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#334366] pb-1.5 font-mono text-[10px]">
        <span className="whitespace-nowrap font-semibold text-[#FBBF24]">
          WORKSITE // MONOREPO
        </span>
        <span className="whitespace-nowrap text-[#7B89A6]">
          CLICK TO HAMMER
        </span>
      </div>

      {/* Main Scaffolding + Mockup Core */}
      <div className="relative flex flex-1 items-center justify-center px-7 py-3">
        {/* Left Pixel Scaffolding Column & Platform */}
        <svg
          viewBox="0 0 28 160"
          className="pointer-events-none absolute top-0 bottom-0 left-0 z-10 h-full w-7"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="2" height="152" fill="#334366" />
          <rect x="20" y="4" width="2" height="152" fill="#334366" />
          <path
            d="M5 18 L20 42 M20 18 L5 42 M5 62 L20 86 M20 62 L5 86 M5 106 L20 130 M20 106 L5 130"
            stroke="#243049"
            strokeWidth="1.5"
          />
          {/* Left standing platform at ~70% height for Hammer Bot */}
          <rect x="1" y="114" width="26" height="3" fill="#F59E0B" />
        </svg>

        {/* Right Pixel Scaffolding Column & Platform */}
        <svg
          viewBox="0 0 28 160"
          className="pointer-events-none absolute top-0 right-0 bottom-0 z-10 h-full w-7"
          aria-hidden="true"
        >
          <rect x="6" y="4" width="2" height="152" fill="#334366" />
          <rect x="23" y="4" width="2" height="152" fill="#334366" />
          <path
            d="M8 18 L23 42 M23 18 L8 42 M8 62 L23 86 M23 62 L8 86 M8 106 L23 130 M23 106 L8 130"
            stroke="#243049"
            strokeWidth="1.5"
          />
          {/* Right standing platform at ~34% height for Welder Bot */}
          <rect x="1" y="54" width="26" height="3" fill="#38BDF8" />
        </svg>

        {/* Overhead Mini Crane Cable + Swinging UI Module Block */}
        <motion.div
          aria-hidden="true"
          style={{ transformOrigin: "top center" }}
          animate={animate ? { rotate: [-2.5, 2.5, -2.5] } : { rotate: 0 }}
          transition={
            animate
              ? { duration: 4.2, repeat: Infinity, ease: "easeInOut" }
              : undefined
          }
          className="pointer-events-none absolute -top-1 right-12 z-20 flex flex-col items-center"
        >
          <div className="h-5 w-0.5 bg-[#9AA8C2]" />
          <div className="border border-[#38BDF8] bg-[#141B2D] px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#38BDF8]">
            UI_MOD
          </div>
        </motion.div>

        {/* Project Visual Core (Micro-Shakes on Hammer Strike!) */}
        <motion.div
          key={shakeTick}
          initial={
            animate && shakeTick > 0
              ? { x: -2, y: 1 }
              : { x: 0, y: 0 }
          }
          animate={{ x: 0, y: 0 }}
          transition={{ type: "spring", stiffness: 650, damping: 18 }}
          className="relative h-[168px] w-full overflow-hidden border-2 border-[#334366] bg-[#0B1120] shadow-[4px_4px_0_#000000]"
        >
          {project.previewImage && !imgError ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={withBasePath(project.previewImage)}
              alt={`${project.title} preview`}
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <ProjectUiMockup project={project} />
          )}

          {/* Unfinished Blueprint Mask Overlay beyond progressPercent */}
          <div
            aria-hidden="true"
            style={{ left: `${project.progressPercent}%` }}
            className="pointer-events-none absolute inset-y-0 right-0 border-l-2 border-dashed border-[#38BDF8] bg-[#090C14]/55 backdrop-blur-[0.5px]"
          >
            <div className="pixel-grid-overlay h-full w-full opacity-75" />
          </div>
        </motion.div>

        {/* Hammer Bot standing on Left Platform striking the frame */}
        <motion.div
          aria-hidden="true"
          animate={
            animate
              ? hammerStep === "windup"
                ? { rotate: -14, x: -2 }
                : hammerStep === "strike"
                  ? { rotate: 12, x: 4 }
                  : { rotate: 0, x: 0 }
              : { rotate: 0, x: 0 }
          }
          transition={{ duration: hammerStep === "strike" ? 0.08 : 0.16 }}
          className="pointer-events-none absolute bottom-[34px] left-1.5 z-20"
        >
          <svg viewBox="0 0 32 32" className="h-9 w-9 overflow-visible">
            {/* Hard hat */}
            <rect x="7" y="2.5" width="18" height="2.5" rx="1" fill="#FBBF24" />
            <rect x="9.5" y="1" width="13" height="2" rx="1" fill="#F59E0B" />
            {/* Head + Visor */}
            <rect x="8" y="4.5" width="16" height="10.5" rx="2" fill="#E6EDF7" />
            <rect x="9.5" y="6" width="13" height="7.5" rx="1" fill="#090C14" />
            <rect x="12" y="8.5" width="2.5" height="2" fill="#38BDF8" />
            <rect x="18" y="8.5" width="2.5" height="2" fill="#38BDF8" />
            {/* Torso & Legs */}
            <rect x="10.5" y="15.5" width="11" height="8" rx="1.5" fill="#334366" />
            <rect x="11.5" y="23.5" width="3" height="5" fill="#E6EDF7" />
            <rect x="17.5" y="23.5" width="3" height="5" fill="#9AA8C2" />
            {/* Articulated Hammer Arm */}
            <motion.g
              style={{ transformBox: "fill-box", transformOrigin: "0% 20%" }}
              animate={
                animate
                  ? hammerStep === "windup"
                    ? { rotate: -65 }
                    : hammerStep === "strike"
                      ? { rotate: 28 }
                      : { rotate: -10 }
                  : { rotate: -10 }
              }
              transition={{ duration: hammerStep === "strike" ? 0.08 : 0.16 }}
            >
              <rect x="21.5" y="16" width="2.5" height="5" rx="1" fill="#E6EDF7" />
              <rect x="23" y="17.5" width="6" height="1.8" fill="#9AA8C2" />
              <rect x="27.5" y="14.5" width="3.5" height="6" rx="0.5" fill="#FBBF24" />
            </motion.g>
          </svg>

          {/* Subtle floating CLANK/FIX/+1 badge */}
          {clankBadge && (
            <motion.span
              key={clankBadge.id}
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: [0, 1, 0], y: -14 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="absolute -top-3 left-4 font-pixel text-[8px] font-bold text-[#FBBF24]"
            >
              {clankBadge.label}
            </motion.span>
          )}
        </motion.div>

        {/* Welder Bot standing on Right Platform */}
        <motion.div
          aria-hidden="true"
          animate={
            animate && weldActive ? { rotate: -8, x: -2 } : { rotate: 0, x: 0 }
          }
          transition={{ duration: 0.15 }}
          className="pointer-events-none absolute top-[26px] right-1.5 z-20"
        >
          <svg
            viewBox="0 0 32 32"
            className="h-9 w-9 -scale-x-100 overflow-visible"
          >
            {/* Hard hat */}
            <rect x="7" y="2.5" width="18" height="2.5" rx="1" fill="#FBBF24" />
            <rect x="9.5" y="1" width="13" height="2" rx="1" fill="#F59E0B" />
            {/* Head + Welding Visor */}
            <rect x="8" y="4.5" width="16" height="10.5" rx="2" fill="#E6EDF7" />
            <rect x="9.5" y="6" width="13" height="7.5" rx="1" fill="#090C14" />
            <rect
              x="12"
              y="8.5"
              width="8.5"
              height="2"
              fill={weldActive ? "#FFFFFF" : "#38BDF8"}
            />
            {/* Torso & Legs */}
            <rect x="10.5" y="15.5" width="11" height="8" rx="1.5" fill="#334366" />
            <rect x="11.5" y="23.5" width="3" height="5" fill="#E6EDF7" />
            <rect x="17.5" y="23.5" width="3" height="5" fill="#9AA8C2" />
            {/* Welding Torch Arm */}
            <rect x="21.5" y="16.5" width="6" height="2" fill="#9AA8C2" />
            {weldActive && (
              <motion.circle
                cx="29"
                cy="17.5"
                r="3.2"
                fill="#38BDF8"
                animate={{ opacity: [0.5, 1, 0.3, 1], scale: [0.8, 1.3, 0.9] }}
                transition={{ duration: 0.14, repeat: Infinity }}
              />
            )}
          </svg>
        </motion.div>
      </div>

      {/* Bottom Thin Hazard Stripe (Amber / Dark Slate) */}
      <div
        aria-hidden="true"
        className="mt-2 h-[5px] w-full"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-45deg, #F59E0B 0px, #F59E0B 6px, #0F172A 6px, #0F172A 12px)",
        }}
      />

      {/* 60fps Particle Sparks Canvas Overlay */}
      <canvas
        ref={sparkCanvasRef}
        aria-hidden="true"
        className="pixelated pointer-events-none absolute inset-0 z-30 h-full w-full"
      />
    </div>
  );
}
