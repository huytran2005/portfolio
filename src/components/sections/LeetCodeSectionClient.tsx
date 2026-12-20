"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import type { HeatmapCell, LeetCodeTelemetry } from "@/lib/leetcode";
import { useLanguage } from "@/hooks/useLanguage";
import { RevealGroup, RevealItem } from "@/components/primitives/Reveal";
import { PixelBadge } from "@/components/primitives/PixelBadge";
import { TechIcon } from "@/components/primitives/TechIcon";
import { LeetCodeBotGrinder } from "./LeetCodeBotGrinder";

interface LeetCodeSectionClientProps {
  data: LeetCodeTelemetry;
}

const HEATMAP_COLORS: Record<HeatmapCell["level"], string> = {
  0: "bg-[#111827] border-[#1E293B]/60",
  1: "bg-[#163B59] border-[#1E496E]",
  2: "bg-[#0284C7] border-[#0EA5E9]",
  3: "bg-[#38BDF8] border-[#7DD3FC]",
  4: "bg-[#F59E0B] border-[#FBBF24]",
};

function formatSyncedIct(iso: string): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "";
  const ict = new Date(ms + 7 * 3600 * 1000);
  const dd = String(ict.getUTCDate()).padStart(2, "0");
  const mm = String(ict.getUTCMonth() + 1).padStart(2, "0");
  const hh = String(ict.getUTCHours()).padStart(2, "0");
  const min = String(ict.getUTCMinutes()).padStart(2, "0");
  return `${dd}/${mm} ${hh}:${min}`;
}

function formatRelativeTime(unixSec: number, nowSec: number, isVi: boolean): string {
  const diff = Math.max(0, nowSec - unixSec);
  if (diff < 60) return isVi ? "vừa xong" : "just now";
  const mins = Math.floor(diff / 60);
  if (mins < 60) return isVi ? `${mins} phút trước` : `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return isVi ? `${hours} giờ trước` : `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return isVi ? `${days} ngày trước` : `${days}d ago`;
  const months = Math.floor(days / 30);
  return isVi ? `${months} tháng trước` : `${months}mo ago`;
}

export function LeetCodeSectionClient({ data }: LeetCodeSectionClientProps) {
  const { locale } = useLanguage();
  const isVi = locale === "vi";

  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(sectionRef, { amount: 0.12 });

  const [boostBot, setBoostBot] = useState(false);
  const [clientNowSec, setClientNowSec] = useState<number | null>(null);

  // Compute client-only timestamp after mount to avoid hydration mismatch
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setClientNowSec(Math.floor(Date.now() / 1000));
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  // Scroll horizontal heatmap to most recent weeks on narrow screens
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollLeft = el.scrollWidth;
  }, []);

  const handleCellHover = (cell: HeatmapCell | null) => {
    const tipEl = tooltipRef.current;
    if (!tipEl) return;
    if (!cell) {
      tipEl.textContent = isVi
        ? "Di chuột vào ô ngày để xem chi tiết"
        : "Hover or focus any day cell";
      setBoostBot(false);
      return;
    }

    const unit =
      cell.count === 1
        ? isVi
          ? "lần nộp"
          : "submission"
        : isVi
          ? "lần nộp"
          : "submissions";
    tipEl.textContent = `${cell.displayDate} — ${cell.count} ${unit}`;
    setBoostBot(cell.count >= 3);
  };

  const totalSolved = data.solved.all;
  const easyPct = totalSolved > 0 ? (data.solved.easy / totalSolved) * 100 : 0;
  const medPct = totalSolved > 0 ? (data.solved.medium / totalSolved) * 100 : 0;
  const hardPct = totalSolved > 0 ? (data.solved.hard / totalSolved) * 100 : 0;

  const syncedLabel = data.syncedAt ? formatSyncedIct(data.syncedAt) : "";

  return (
    <section
      ref={sectionRef}
      id="leetcode"
      className="mx-auto max-w-[1440px] scroll-mt-24 px-4 pt-24 pb-16 sm:px-6 lg:px-10 lg:pt-32 lg:pb-24"
    >
      <RevealGroup staggerMs={55}>
        {/* Header */}
        <RevealItem>
          <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2.5">
                <PixelBadge tone="cyan">04 / CONSISTENCY &amp; DSA</PixelBadge>
                {data.source === "LIVE" && (
                  <PixelBadge tone="solid-cyan">
                    {syncedLabel ? `SYNCED · ${syncedLabel} UTC+7` : "SYNCED"}
                  </PixelBadge>
                )}
                {data.source === "SNAPSHOT" && (
                  <PixelBadge tone="slate">
                    {syncedLabel ? `SNAPSHOT · ${syncedLabel} UTC+7` : "SNAPSHOT"}
                  </PixelBadge>
                )}
              </div>

              <h2 className="text-[clamp(32px,4.2vw,52px)] leading-[1.06] font-bold tracking-[-0.025em] text-[#E6EDF7]">
                Problem Solving{" "}
                <span className="text-[#38BDF8]">&amp; Daily Grind</span>
              </h2>
              <p className="mt-3 max-w-[620px] text-sm leading-relaxed text-[#9AA8C2] sm:text-[15px]">
                {isVi
                  ? "Rèn luyện tư duy thuật toán, cấu trúc dữ liệu và tính kỷ luật mỗi ngày trên LeetCode."
                  : "Sharpening algorithmic problem-solving, data structures, and daily engineering discipline on LeetCode."}
              </p>
            </div>

            <a
              href={data.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pixel-press inline-flex min-h-[44px] shrink-0 items-center gap-2 border-2 border-[#334366] bg-[#0E1320] px-4 py-2.5 font-mono text-xs font-semibold tracking-wider text-[#E6EDF7] uppercase shadow-[3px_3px_0px_#03050A] hover:border-[#38BDF8] hover:text-[#38BDF8]"
            >
              <TechIcon name="LeetCode" size={14} hoverBrandColor />
              <span>LEETCODE PROFILE</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </RevealItem>

        {data.source === "UNAVAILABLE" ? (
          <RevealItem>
            <div className="border border-[#243049] bg-[#0B1120]/80 p-6 font-mono text-sm text-[#9AA8C2]">
              {isVi
                ? "Chưa có dữ liệu đồng bộ — kiểm tra cấu hình LEETCODE_USERNAME hoặc chạy `node scripts/sync-leetcode.mjs`."
                : "No synced LeetCode data available yet — configure LEETCODE_USERNAME or run `node scripts/sync-leetcode.mjs`."}
            </div>
          </RevealItem>
        ) : (
          <div className="flex flex-col gap-5">
            {/* Row 1: 4-Cell Compact Telemetry Strip */}
            <RevealItem>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {/* 1. Total Solved + Difficulty Bar */}
                <div className="flex flex-col justify-between gap-3 border border-[#243049] bg-[#0B1120]/80 p-4 sm:p-5">
                  <div className="font-mono text-[10px] tracking-widest text-[#7B89A6] uppercase">
                    {isVi ? "TỔNG BÀI ĐÃ GIẢI" : "TOTAL SOLVED"}
                  </div>
                  <div className="font-pixel text-2xl text-[#E6EDF7] sm:text-3xl">
                    {data.solved.all}
                  </div>
                  <div>
                    <div className="mb-1.5 flex h-1.5 w-full overflow-hidden bg-[#1E293B]">
                      <span
                        style={{ width: `${easyPct}%` }}
                        className="bg-[#34D399]/80"
                      />
                      <span
                        style={{ width: `${medPct}%` }}
                        className="bg-[#F59E0B]"
                      />
                      <span
                        style={{ width: `${hardPct}%` }}
                        className="bg-[#F87171]/85"
                      />
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[10px] text-[#9AA8C2]">
                      <span>
                        <span className="text-[#34D399]">E</span> {data.solved.easy}
                      </span>
                      <span>
                        <span className="text-[#F59E0B]">M</span>{" "}
                        {data.solved.medium}
                      </span>
                      <span>
                        <span className="text-[#F87171]">H</span> {data.solved.hard}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. Current Streak + Tiny Pixel Flame */}
                <div className="flex flex-col justify-between gap-3 border border-[#243049] bg-[#0B1120]/80 p-4 sm:p-5">
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-widest text-[#7B89A6] uppercase">
                    <span>{isVi ? "CHUỖI NGÀY LIÊN TỤC" : "CURRENT STREAK"}</span>
                    <svg
                      viewBox="0 0 8 10"
                      shapeRendering="crispEdges"
                      className="pixelated h-3.5 w-3"
                      aria-hidden="true"
                    >
                      <rect x="3" y="0" width="2" height="2" fill="#F59E0B" />
                      <rect x="2" y="2" width="4" height="3" fill="#F59E0B" />
                      <rect x="1" y="5" width="6" height="4" fill="#F59E0B" />
                      <rect x="3" y="5" width="2" height="3" fill="#FEF3C7" />
                    </svg>
                  </div>
                  <div
                    className={`font-pixel text-2xl sm:text-3xl ${
                      data.streak > 0 ? "text-[#F59E0B]" : "text-[#E6EDF7]"
                    }`}
                  >
                    {data.streak}
                    <span className="ml-1.5 font-mono text-xs text-[#9AA8C2]">
                      {isVi ? "ngày" : "days"}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-[#7B89A6]">
                    UTC+7 · @{data.username}
                  </div>
                </div>

                {/* 3. Active Days */}
                <div className="flex flex-col justify-between gap-3 border border-[#243049] bg-[#0B1120]/80 p-4 sm:p-5">
                  <div className="font-mono text-[10px] tracking-widest text-[#7B89A6] uppercase">
                    {isVi ? "SỐ NGÀY HOẠT ĐỘNG" : "ACTIVE DAYS"}
                  </div>
                  <div className="font-pixel text-2xl text-[#38BDF8] sm:text-3xl">
                    {data.totalActiveDays}
                  </div>
                  <div className="font-mono text-[11px] text-[#7B89A6]">
                    {isVi ? "Trong 52 tuần gần nhất" : "Past 52 weeks"}
                  </div>
                </div>

                {/* 4. Top Language */}
                <div className="flex flex-col justify-between gap-3 border border-[#243049] bg-[#0B1120]/80 p-4 sm:p-5">
                  <div className="font-mono text-[10px] tracking-widest text-[#7B89A6] uppercase">
                    {isVi ? "NGÔN NGỮ CHÍNH" : "TOP LANGUAGE"}
                  </div>
                  <div className="flex items-center gap-2.5 font-pixel text-xl text-[#E6EDF7] sm:text-2xl">
                    {data.topLanguage ? (
                      <>
                        <TechIcon
                          name={data.topLanguage.name}
                          size={20}
                          colored
                        />
                        <span>{data.topLanguage.name}</span>
                      </>
                    ) : (
                      "—"
                    )}
                  </div>
                  <div className="font-mono text-[11px] text-[#9AA8C2]">
                    {data.topLanguage
                      ? isVi
                        ? `${data.topLanguage.solved} bài đã giải`
                        : `${data.topLanguage.solved} problems solved`
                      : isVi
                        ? "Chưa có dữ liệu"
                        : "No language stats"}
                  </div>
                </div>
              </div>
            </RevealItem>

            {/* Row 2: 52-Week Pixel Activity Heatmap + Late-Night Grinder Bot */}
            <RevealItem yOffset={16}>
              <div className="relative border border-[#243049] bg-[#0B1120]/80 p-4 sm:p-6">
                {/* Dedicated Top Bar with Title on Left & Grinder Bot perched on Right */}
                <div className="mb-3 flex items-end justify-between gap-4 border-b border-[#1E293B] pb-2">
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-semibold text-[#E6EDF7]">
                      {isVi
                        ? "BẢN ĐỒ HOẠT ĐỘNG 52 TUẦN (UTC+7)"
                        : "52-WEEK ACTIVITY HEATMAP (UTC+7)"}
                    </div>
                    <span
                      ref={tooltipRef}
                      aria-live="polite"
                      className="mt-0.5 block font-mono text-[11px] text-[#38BDF8]"
                    >
                      {isVi
                        ? "Di chuột vào ô ngày để xem chi tiết"
                        : "Hover or focus any day cell"}
                    </span>
                  </div>

                  {/* Dedicated uncluttered perch for the 11x12 Late-Night Grinder Bot */}
                  <div className="hidden shrink-0 sm:block">
                    <LeetCodeBotGrinder
                      boostActive={boostBot}
                      isInView={isInView}
                    />
                  </div>
                </div>

                {/* Scrollable 52-Week Grid (fills 100% width cleanly on desktop) */}
                <div
                  ref={scrollContainerRef}
                  className="overflow-x-auto pb-2"
                >
                  <div className="w-full min-w-[720px]">
                    {/* Month Labels Row */}
                    <div className="mb-1.5 grid grid-cols-[repeat(52,minmax(0,1fr))] gap-[3px] font-mono text-[10px] text-[#7B89A6]">
                      {data.heatmapWeeks.map((week) => (
                        <div key={week.weekIndex} className="min-w-0">
                          {week.monthLabel ? (
                            <span className="whitespace-nowrap">
                              {week.monthLabel}
                            </span>
                          ) : null}
                        </div>
                      ))}
                    </div>

                    {/* 7x52 Pixel Cells */}
                    <div className="grid grid-cols-[repeat(52,minmax(0,1fr))] gap-[3px]">
                      {data.heatmapWeeks.map((week) => (
                        <div
                          key={week.weekIndex}
                          className="flex flex-col gap-[3px]"
                        >
                          {week.days.map((cell) => (
                            <button
                              key={cell.dateKey}
                              type="button"
                              onMouseEnter={() => handleCellHover(cell)}
                              onFocus={() => handleCellHover(cell)}
                              onMouseLeave={() => handleCellHover(null)}
                              onBlur={() => handleCellHover(null)}
                              aria-label={`${cell.displayDate}: ${cell.count} submissions`}
                              className={`aspect-square w-full rounded-[1px] border transition-transform hover:scale-125 focus-visible:scale-125 ${HEATMAP_COLORS[cell.level]}`}
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Legend */}
                <div className="mt-3 flex items-center justify-end gap-1.5 font-mono text-[10px] text-[#7B89A6]">
                  <span>{isVi ? "Ít" : "Less"}</span>
                  {([0, 1, 2, 3, 4] as const).map((lvl) => (
                    <span
                      key={lvl}
                      aria-hidden="true"
                      className={`inline-block h-[10px] w-[10px] rounded-[1px] border ${HEATMAP_COLORS[lvl]}`}
                    />
                  ))}
                  <span>{isVi ? "Nhiều" : "More"}</span>
                </div>
              </div>
            </RevealItem>

            {/* Row 3: Recent Accepted Submissions (hidden cleanly if empty) */}
            {data.recentAc.length > 0 && (
              <RevealItem yOffset={14}>
                <div className="border border-[#243049] bg-[#0B1120]/80">
                  <div className="flex items-center justify-between border-b border-[#243049] px-4 py-2.5 font-mono text-[11px] font-semibold tracking-wider text-[#9AA8C2] uppercase">
                    <span>
                      {isVi
                        ? "BÀI NỘP ACCEPTED GẦN ĐÂY"
                        : "RECENT ACCEPTED SUBMISSIONS"}
                    </span>
                    <span className="text-[#38BDF8]">
                      {data.recentAc.length} LATEST
                    </span>
                  </div>

                  <div className="divide-y divide-[#243049]">
                    {data.recentAc.map((sub, idx) => (
                      <a
                        key={sub.id}
                        href={`https://leetcode.com/problems/${sub.titleSlug}/`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onMouseEnter={() => setBoostBot(true)}
                        onMouseLeave={() => setBoostBot(false)}
                        className="group flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm transition-colors hover:bg-[#141B2D]/75"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="font-mono text-xs font-bold text-[#38BDF8]">
                            0{idx + 1}
                          </span>
                          <span className="truncate font-medium text-[#E6EDF7] group-hover:text-[#38BDF8]">
                            {sub.title}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-4 font-mono text-xs">
                          <span
                            suppressHydrationWarning
                            className="text-[#7B89A6]"
                          >
                            {clientNowSec !== null
                              ? formatRelativeTime(
                                  sub.timestamp,
                                  clientNowSec,
                                  isVi
                                )
                              : ""}
                          </span>
                          <span className="text-[#38BDF8]" aria-hidden="true">
                            ↗
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </RevealItem>
            )}
          </div>
        )}
      </RevealGroup>
    </section>
  );
}
