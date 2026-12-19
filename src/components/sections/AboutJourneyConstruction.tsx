"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { CERTIFICATES } from "@/data/portfolio";
import type { ProjectRecord } from "@/lib/projects";
import type { LeetCodeTelemetry } from "@/lib/leetcode";
import { useLanguage } from "@/hooks/useLanguage";
import { useMotionPreference } from "@/hooks/useMotionPreference";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

const ROW06_LABELS_EN = [
  "Next Milestone · Building...",
  "Shipping Production Apps...",
  "Expanding Fullstack Craft...",
] as const;

const ROW06_LABELS_VI = [
  "Cột mốc tiếp theo · Đang xây...",
  "Đóng gói sản phẩm thực tế...",
  "Mở rộng kỹ năng Fullstack...",
] as const;

const BLUE_SPARK_COLORS = ["#38BDF8", "#7DD3FC", "#60A5FA", "#E0F2FE"] as const;

interface JourneyRow {
  id: string;
  index: string;
  label: string;
  sub: string;
  value: string;
  href?: string;
}

interface AboutJourneyConstructionProps {
  projects: ProjectRecord[];
  leetcode: LeetCodeTelemetry;
}

/**
 * Keeps the minimalist horizontal journey table intact while syncing real
 * project/certificate/LeetCode telemetry, adding anchor jump links, and
 * framing Row `06` with the Blue Blueprint gantry crane & builder bots.
 */
export function AboutJourneyConstruction({
  projects,
  leetcode,
}: AboutJourneyConstructionProps) {
  const { locale } = useLanguage();
  const isVi = locale === "vi";
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const row5Ref = useRef<HTMLDivElement | null>(null);
  const sparkCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<Spark[]>([]);
  const rafRef = useRef<number | null>(null);

  const isInView = useInView(wrapperRef, { amount: 0.2 });
  const animate = fxEnabled && !prefersReducedMotion && isInView;

  const [craneStep, setCraneStep] = useState<"left" | "drop" | "right">("left");
  const [weldOn, setWeldOn] = useState(false);
  const [hammerStep, setHammerStep] = useState<"idle" | "windup" | "strike">(
    "idle"
  );
  const [slotPulse, setSlotPulse] = useState(0);
  const [labelIdx, setLabelIdx] = useState(0);
  const [isHoveringRow5, setIsHoveringRow5] = useState(false);

  const emitSparks = useCallback(
    (xNorm: number, yNorm: number, count: number) => {
      if (!animate) return;
      const canvas = sparkCanvasRef.current;
      if (!canvas) return;
      const sx = canvas.width * xNorm;
      const sy = canvas.height * yNorm;
      for (let i = 0; i < count; i += 1) {
        const angle = -Math.PI * (0.15 + Math.random() * 0.7);
        const speed = 1.2 + Math.random() * 2.4;
        sparksRef.current.push({
          x: sx,
          y: sy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          color:
            BLUE_SPARK_COLORS[
              Math.floor(Math.random() * BLUE_SPARK_COLORS.length)
            ],
          size: Math.random() > 0.5 ? 2.5 : 2,
          life: 0,
          maxLife: 20 + Math.floor(Math.random() * 14),
        });
      }
    },
    [animate]
  );

  // 60fps blue spark particle loop over Row 05
  useEffect(() => {
    const canvas = sparkCanvasRef.current;
    const container = row5Ref.current;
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

      const alive: Spark[] = [];
      for (const p of sparksRef.current) {
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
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

  // Overhead gantry crane trolley cycle
  useEffect(() => {
    if (!animate) return;
    let alive = true;
    const timers: number[] = [];

    const runCrane = () => {
      if (!alive) return;
      setCraneStep("right");
      timers.push(
        window.setTimeout(() => {
          if (!alive) return;
          setCraneStep("drop");
          timers.push(
            window.setTimeout(() => {
              if (!alive) return;
              setCraneStep("left");
              timers.push(window.setTimeout(runCrane, 3200));
            }, 1500)
          );
        }, 1800)
      );
    };

    timers.push(window.setTimeout(runCrane, 600));
    return () => {
      alive = false;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [animate]);

  // Cyber Welder Bot irregular arc burst on Row 05 right seam
  useEffect(() => {
    if (!animate) return;
    let alive = true;
    const timers: number[] = [];

    const runWeld = () => {
      if (!alive) return;
      setWeldOn(true);
      emitSparks(0.97, 0.25, 4);

      timers.push(
        window.setTimeout(() => {
          if (!alive) return;
          setWeldOn(false);
          timers.push(
            window.setTimeout(runWeld, 1600 + Math.random() * 900)
          );
        }, 520)
      );
    };

    timers.push(window.setTimeout(runWeld, 800));
    return () => {
      alive = false;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [animate, emitSparks]);

  // Cyber Builder Bot strike cycle near `[ ? ]` slot
  useEffect(() => {
    if (!animate) return;
    let alive = true;
    const timers: number[] = [];

    const runStrike = () => {
      if (!alive) return;
      setHammerStep("windup");
      timers.push(
        window.setTimeout(() => {
          if (!alive) return;
          setHammerStep("strike");
          setSlotPulse((n) => n + 1);
          emitSparks(0.93, 0.88, isHoveringRow5 ? 5 : 3);

          timers.push(
            window.setTimeout(() => {
              if (!alive) return;
              setHammerStep("idle");
              const rest = isHoveringRow5
                ? 480
                : 950 + Math.random() * 800;
              timers.push(window.setTimeout(runStrike, rest));
            }, 140)
          );
        }, 170)
      );
    };

    timers.push(window.setTimeout(runStrike, 500));
    return () => {
      alive = false;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [animate, emitSparks, isHoveringRow5]);

  useEffect(() => {
    if (!animate) return;
    const id = window.setInterval(() => {
      setLabelIdx((i) => (i + 1) % ROW06_LABELS_EN.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [animate]);

  const row6Text = isVi
    ? ROW06_LABELS_VI[labelIdx]
    : ROW06_LABELS_EN[labelIdx];

  const rows = useMemo<JourneyRow[]>(() => {
    const primaryProject = projects[0];
    const verifiedBadgesCount = CERTIFICATES.filter((c) => !c.isSummary).length;
    const hasLeetCode = leetcode.source !== "UNAVAILABLE";

    const leetcodeSub = hasLeetCode
      ? leetcode.streak > 0
        ? isVi
          ? `@${leetcode.username} · streak ${leetcode.streak} ngày`
          : `@${leetcode.username} · ${leetcode.streak}d streak`
        : isVi
          ? `@${leetcode.username} · ${leetcode.totalActiveDays} ngày hoạt động`
          : `@${leetcode.username} · ${leetcode.totalActiveDays} active days`
      : isVi
        ? `@${leetcode.username} · Đang đồng bộ...`
        : `@${leetcode.username} · Syncing...`;

    return [
      {
        id: "years-it",
        index: "01",
        label: isVi ? "Năm học CNTT" : "Years Studying IT",
        sub: isVi ? "UTH · TP. Hồ Chí Minh" : "UTH · Ho Chi Minh City",
        value: "2+",
      },
      {
        id: "active-project",
        index: "02",
        label: isVi ? "Dự án nhóm nổi bật" : "Featured Team Project",
        sub: primaryProject
          ? `${primaryProject.title} · Team Lead · Fullstack & GIS`
          : "SafeFire GIS · Team Lead · Fullstack & GIS",
        value: String(projects.length),
        href: "#projects",
      },
      {
        id: "ui-screens",
        index: "03",
        label: isVi ? "Màn hình UI thiết kế" : "UI Screens Designed",
        sub: isVi
          ? "Luồng người dùng & Wireframe (S-01..S-13)"
          : "User Flow & Wireframes (S-01..S-13)",
        value: "13",
      },
      {
        id: "cloud-badges",
        index: "04",
        label: isVi ? "Chứng chỉ Cloud xác thực" : "Verified Cloud Badges",
        sub: "Google Cloud · Credly",
        value: String(verifiedBadgesCount),
        href: "#certificates",
      },
      {
        id: "leetcode-solved",
        index: "05",
        label: isVi ? "Bài LeetCode đã giải" : "LeetCode Problems Solved",
        sub: leetcodeSub,
        value: hasLeetCode ? String(leetcode.solved.all) : "—",
        href: "#leetcode",
      },
    ];
  }, [isVi, leetcode, projects]);

  const handleRowAnchorClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (!href.startsWith("#")) return;
      const targetEl = document.getElementById(href.slice(1));
      if (!targetEl) return;
      e.preventDefault();
      targetEl.scrollIntoView({
        behavior: fxEnabled && !prefersReducedMotion ? "smooth" : "auto",
      });
      window.history.replaceState(null, "", href);
    },
    [fxEnabled, prefersReducedMotion]
  );

  return (
    <div ref={wrapperRef} className="mt-4">
      <div className="mb-1 flex items-center justify-between font-mono text-[11px] tracking-widest text-[#38BDF8] uppercase">
        <span>{isVi ? "HÀNH TRÌNH & DỮ LIỆU THỰC" : "JOURNEY & MILESTONES"}</span>
        <span className="text-[#FBBF24]">UTH · @HUYTRAN2005</span>
      </div>

      {/* A. Blue-First Overhead Gantry Rail + Mini Crane Trolley */}
      <div
        className="relative h-7 border-b-2 border-[#1E3A5F]"
        aria-hidden="true"
      >
        <div className="absolute bottom-0 left-0 h-5 w-1 bg-[#1E3A5F]" />
        <div className="absolute right-0 bottom-0 h-5 w-1 bg-[#38BDF8]" />
        <div className="absolute top-1.5 right-1 left-1 h-0.5 bg-[#1E3A5F]" />
        <div className="absolute top-1.5 right-4 left-4 h-[1px] bg-[#38BDF8]/40" />

        {/* Mini Blue Steel Crane Trolley */}
        <motion.div
          initial={false}
          animate={
            animate
              ? {
                  left:
                    craneStep === "left"
                      ? "14%"
                      : craneStep === "right"
                        ? "82%"
                        : "82%",
                }
              : { left: "78%" }
          }
          transition={
            animate
              ? { type: "spring", stiffness: 120, damping: 20 }
              : { duration: 0 }
          }
          className="absolute top-0 hidden flex-col items-center sm:flex"
        >
          <div className="flex h-2.5 w-6 items-center justify-center border border-[#38BDF8]/70 bg-[#1E3A5F]">
            <span className="h-1 w-1 bg-[#38BDF8]" />
          </div>
          <motion.div
            animate={
              animate && craneStep === "drop" ? { height: 14 } : { height: 5 }
            }
            transition={{ type: "spring", stiffness: 200, damping: 18 }}
            className="w-0.5 bg-[#7DD3FC]"
          />
          {animate && craneStep === "drop" && (
            <div className="h-2.5 w-2.5 border border-[#7DD3FC] bg-[#38BDF8]/45 shadow-[0_0_8px_#38BDF8]" />
          )}
        </motion.div>
      </div>

      {/* Synced 5 Data Rows `01` - `05` */}
      <div className="divide-y divide-[#243049] border-x border-t border-[#243049] bg-[#0A0D14]/90">
        {rows.map((row) => {
          const content = (
            <>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold text-[#FBBF24]">
                  {row.index}
                </span>
                <span
                  className={`font-medium text-[#E6EDF7] ${
                    row.href
                      ? "transition-colors group-hover:text-[#38BDF8]"
                      : ""
                  }`}
                >
                  {row.label}
                </span>
              </div>
              <div className="flex items-center gap-3 sm:gap-4">
                <span
                  className={`font-mono text-xs text-[#7B89A6] ${
                    row.href
                      ? "transition-colors group-hover:text-[#9AA8C2]"
                      : ""
                  }`}
                >
                  {row.sub}
                </span>
                <span className="font-pixel text-sm text-[#38BDF8]">
                  {row.value}
                </span>
                {row.href ? (
                  <span
                    aria-hidden="true"
                    className="w-3 text-center font-mono text-[11px] text-[#38BDF8]/55 transition-transform duration-150 group-hover:translate-y-0.5 group-hover:text-[#38BDF8]"
                  >
                    ↓
                  </span>
                ) : (
                  <span aria-hidden="true" className="w-3" />
                )}
              </div>
            </>
          );

          if (row.href) {
            return (
              <a
                key={row.id}
                href={row.href}
                onClick={(e) => handleRowAnchorClick(e, row.href!)}
                className="group flex flex-wrap items-center justify-between gap-3 py-3.5 pr-12 pl-4 text-sm transition-colors hover:bg-[#38BDF8]/[0.04] focus-visible:outline-2 focus-visible:outline-[#38BDF8] sm:pr-24"
              >
                {content}
              </a>
            );
          }

          return (
            <div
              key={row.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3.5 pr-12 pl-4 text-sm sm:pr-24"
            >
              {content}
            </div>
          );
        })}
      </div>

      {/* B. Blue Blueprint Slot — Unfinished Row `06` */}
      <div
        ref={row5Ref}
        onMouseEnter={() => setIsHoveringRow5(true)}
        onMouseLeave={() => setIsHoveringRow5(false)}
        className="relative flex flex-wrap items-center justify-between gap-3 border-t border-[#243049] bg-[#38BDF8]/[0.05] py-3.5 pr-12 pl-4 text-sm sm:pr-24"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 border-b border-l border-[#1E3A5F]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-1/2 border-r border-b border-dashed border-[#38BDF8]/50"
        />

        {/* Tiny Blue Hologram Beacon Marker at Bottom-Left Corner */}
        <svg
          viewBox="0 0 10 12"
          shapeRendering="crispEdges"
          aria-hidden="true"
          className="pixelated pointer-events-none absolute -bottom-1 -left-1.5 z-20 h-3 w-2.5"
        >
          <rect
            x="4"
            y="1"
            width="2"
            height="2"
            fill="#38BDF8"
            className={animate ? "animate-pixel-blink" : ""}
          />
          <rect x="4" y="3" width="2" height="5" fill="#1E3A5F" />
          <rect x="2" y="8" width="6" height="3" fill="#0F172A" />
        </svg>

        <div className="relative z-10 flex items-center gap-3">
          <span
            className={`font-mono text-xs font-bold text-[#38BDF8] ${
              animate ? "animate-pixel-blink" : ""
            }`}
          >
            06
          </span>
          <span className="font-mono text-xs text-[#BAE6FD]/80">
            {row6Text}
            <span
              aria-hidden="true"
              className={`ml-0.5 text-[#38BDF8] ${
                animate ? "animate-pixel-blink" : ""
              }`}
            >
              _
            </span>
          </span>
        </div>

        {/* Right `[ ? ]` Blue Blueprint Target Slot */}
        <div className="relative z-10 flex items-center gap-3 sm:gap-4">
          <span className="hidden font-mono text-[10px] text-[#60A5FA]/80 sm:inline">
            {isVi ? "ĐANG LẮP RÁP" : "IN PROGRESS"}
          </span>

          <motion.span
            key={slotPulse}
            initial={
              animate && slotPulse > 0
                ? { scale: 1.08, borderColor: "#7DD3FC" }
                : false
            }
            animate={{ scale: 1, borderColor: "rgba(56, 189, 248, 0.65)" }}
            transition={{ type: "spring", stiffness: 500, damping: 20 }}
            className="inline-flex items-center gap-1 border border-dashed border-[#38BDF8]/65 bg-[#090C14] px-2 py-0.5 font-pixel text-xs text-[#38BDF8]"
          >
            [ ? ]
          </motion.span>
          <span aria-hidden="true" className="w-3" />
        </div>

        {/* Blue Cyber Builder Bot 1: Hammer Bot along bottom-right edge */}
        <motion.div
          aria-hidden="true"
          animate={
            animate
              ? hammerStep === "windup"
                ? { rotate: -10, x: -1 }
                : hammerStep === "strike"
                  ? { rotate: 10, x: 2 }
                  : { rotate: 0, x: 0 }
              : { rotate: 0, x: 0 }
          }
          transition={{ duration: hammerStep === "strike" ? 0.08 : 0.15 }}
          className="pointer-events-none absolute -bottom-4 right-2 z-20 hidden sm:right-3 sm:block"
        >
          <svg viewBox="0 0 24 24" className="h-7 w-7 overflow-visible">
            {/* Blue Engineer Hard Hat */}
            <rect x="5" y="1.5" width="14" height="2" rx="1" fill="#38BDF8" />
            <rect x="7" y="0.5" width="10" height="1.5" rx="0.5" fill="#60A5FA" />
            {/* Head + Luminous Visor */}
            <rect x="6" y="3.5" width="12" height="8" rx="1.5" fill="#1E3A5F" />
            <rect x="7" y="4.5" width="10" height="6" rx="1" fill="#090C14" />
            <rect x="9" y="6.5" width="2" height="2" fill="#E0F2FE" />
            <rect x="13" y="6.5" width="2" height="2" fill="#E0F2FE" />
            {/* Armored Torso & Legs */}
            <rect x="8" y="11.5" width="8" height="6" rx="1" fill="#0F172A" />
            <rect x="10" y="13" width="4" height="2" fill="#38BDF8" />
            <rect x="9" y="17.5" width="2.5" height="4" fill="#60A5FA" />
            <rect x="12.5" y="17.5" width="2.5" height="4" fill="#1E3A5F" />
            {/* Energy Hammer */}
            <motion.g
              style={{ transformBox: "fill-box", transformOrigin: "0% 20%" }}
              animate={
                animate
                  ? hammerStep === "windup"
                    ? { rotate: -55 }
                    : hammerStep === "strike"
                      ? { rotate: 24 }
                      : { rotate: -8 }
                  : { rotate: -8 }
              }
              transition={{ duration: hammerStep === "strike" ? 0.08 : 0.15 }}
            >
              <rect x="16" y="12" width="4" height="1.5" fill="#7DD3FC" />
              <rect x="19" y="10" width="2.5" height="4.5" fill="#38BDF8" />
            </motion.g>
          </svg>
        </motion.div>

        {/* Blue Cyber Welder Bot 2: Top-right dashed seam */}
        <motion.div
          aria-hidden="true"
          animate={
            animate && weldOn ? { rotate: -6, x: -1 } : { rotate: 0, x: 0 }
          }
          transition={{ duration: 0.14 }}
          className="pointer-events-none absolute -top-3.5 -right-2 z-20 sm:-right-3"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7 -scale-x-100 overflow-visible"
          >
            <rect x="5" y="1.5" width="14" height="2" rx="1" fill="#38BDF8" />
            <rect x="7" y="0.5" width="10" height="1.5" rx="0.5" fill="#60A5FA" />
            <rect x="6" y="3.5" width="12" height="8" rx="1.5" fill="#1E3A5F" />
            <rect x="7" y="4.5" width="10" height="6" rx="1" fill="#090C14" />
            <rect
              x="9"
              y="6.5"
              width="6"
              height="1.8"
              fill={weldOn ? "#FFFFFF" : "#E0F2FE"}
            />
            <rect x="8" y="11.5" width="8" height="6" rx="1" fill="#0F172A" />
            <rect x="10" y="13" width="4" height="2" fill="#60A5FA" />
            <rect x="9" y="17.5" width="2.5" height="4" fill="#60A5FA" />
            <rect x="12.5" y="17.5" width="2.5" height="4" fill="#1E3A5F" />
            <rect x="16" y="12.5" width="4.5" height="1.5" fill="#7DD3FC" />
            {weldOn && (
              <motion.circle
                cx="21"
                cy="13.2"
                r="2.8"
                fill="#38BDF8"
                animate={{ opacity: [0.5, 1, 0.4, 1], scale: [0.85, 1.3, 0.9] }}
                transition={{ duration: 0.14, repeat: Infinity }}
              />
            )}
          </svg>
        </motion.div>

        {/* 60fps Blue Sparks Canvas Overlay */}
        <canvas
          ref={sparkCanvasRef}
          aria-hidden="true"
          className="pixelated pointer-events-none absolute inset-0 z-30 h-full w-full"
        />
      </div>
    </div>
  );
}
