"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import type { TechStackItem } from "@/data/portfolio";
import { useLanguage } from "@/hooks/useLanguage";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { EASE_OUT_EXPO, SPRING_SNAPPY } from "@/lib/motion";
import { PixelBadge } from "@/components/primitives/PixelBadge";
import { TechIcon } from "@/components/primitives/TechIcon";
import { LanguageDuelArena } from "@/components/primitives/LanguageDuelArena";
import { WarehouseInspectorBot } from "./StackCrateBots";

interface StackCrateGridProps {
  items: TechStackItem[];
  projectTitles: Record<string, string>;
}

const SHELF_GROUPS = [
  {
    key: "frontend",
    en: "FRONTEND",
    vi: "FRONTEND",
    ids: [
      "html5",
      "css3",
      "javascript",
      "typescript",
      "react",
      "nextjs",
      "tailwind",
    ],
  },
  {
    key: "backend",
    en: "BACKEND & DB",
    vi: "BACKEND & DB",
    ids: ["java", "springboot", "nodejs", "postgis", "flyway"],
  },
  {
    key: "workflow",
    en: "MOBILE & INFRA",
    vi: "MOBILE & HẠ TẦNG",
    ids: ["flutter", "kotlin", "docker", "minio", "git", "figma"],
  },
] as const;

function getShelfIndexForId(crateId: string): number {
  const idx = SHELF_GROUPS.findIndex((g) =>
    (g.ids as readonly string[]).includes(crateId)
  );
  return idx >= 0 ? idx : 0;
}

export function StackCrateGrid({ items, projectTitles }: StackCrateGridProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(gridRef, { amount: 0.15 });

  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? "");
  const [selectionSignal, setSelectionSignal] = useState(0);
  const [hoveredLang, setHoveredLang] = useState<"vi" | "en" | null>(null);

  const { fxEnabled } = useMotionPreference();
  const { locale } = useLanguage();
  const isVi = locale === "vi";

  const activeItem = items.find((item) => item.id === selectedId) ?? items[0];
  const activeShelfIndex = getShelfIndexForId(activeItem?.id ?? "");

  const handleSelectCrate = (id: string) => {
    setSelectedId(id);
    setSelectionSignal((s) => s + 1);
  };

  const handleOpenLinkedProject = (projectId: string) => {
    const el = document.getElementById("projects");
    el?.scrollIntoView({ behavior: fxEnabled ? "smooth" : "instant" });
    window.setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("open-project-lab", { detail: { projectId } })
      );
    }, fxEnabled ? 260 : 0);
  };

  return (
    <div ref={gridRef} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Supply Shelf with pipe + ladder + Warehouse Inspector Bot */}
        <div className="relative border border-[#243049] bg-[#0A0D14] p-5 sm:p-6 lg:col-span-8">
          <div
            aria-hidden="true"
            className="mb-5 flex items-center justify-between border-b-2 border-[#334366] pb-2 font-mono text-[10px] text-[#7B89A6]"
          >
            <span>PIPE_LINE // SUPPLY_RACK</span>
            <span className="text-[#38BDF8]">CLICK CRATE TO INSPECT</span>
          </div>

          <div className="relative pr-10 sm:pr-14">
            {/* Pixel Ladder + Active Warehouse Inspector Bot */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 bottom-0 flex w-7 flex-col items-center justify-between border-x-2 border-[#334366] py-2"
            >
              {Array.from({ length: 10 }).map((_, i) => (
                <span key={i} className="h-0.5 w-full bg-[#334366]" />
              ))}
              <WarehouseInspectorBot
                activeShelfIndex={activeShelfIndex}
                selectionSignal={selectionSignal}
                isInView={isInView}
              />
            </div>

            <div className="space-y-5">
              {SHELF_GROUPS.map((group) => {
                const groupItems = group.ids
                  .map((id) => items.find((it) => it.id === id))
                  .filter((it): it is TechStackItem => Boolean(it));

                return (
                  <div
                    key={group.key}
                    className="flex flex-col gap-3 border-b border-[#243049] pb-4 last:border-b-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <span className="w-32 shrink-0 border border-[#243049] bg-[#111726] px-2.5 py-1 font-mono text-[10px] tracking-wider text-[#9AA8C2] uppercase">
                      {isVi ? group.vi : group.en}
                    </span>

                    <div className="flex flex-wrap gap-2.5">
                      {groupItems.map((item) => {
                        const isSelected = activeItem?.id === item.id;
                        return (
                          <motion.button
                            key={item.id}
                            type="button"
                            whileTap={fxEnabled ? { scale: 0.96 } : undefined}
                            transition={SPRING_SNAPPY}
                            onClick={() => handleSelectCrate(item.id)}
                            aria-pressed={isSelected}
                            className={`pixel-press relative inline-flex items-center gap-2 border px-3.5 py-2 font-mono text-xs transition-colors ${
                              isSelected
                                ? "border-[#38BDF8] bg-[#38BDF8] font-bold text-[#090C14]"
                                : "border-[#334366] bg-[#111726] text-[#E6EDF7] hover:border-[#38BDF8]"
                            }`}
                          >
                            <TechIcon
                              name={item.name}
                              size={15}
                              forceMonochrome={isSelected}
                              hoverBrandColor={!isSelected}
                            />
                            <span>{item.name}</span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Cyber-Pixel Energy Blade Duel Arena & Languages Card */}
        <div className="flex flex-col justify-between border border-[#243049] bg-[#0A0D14] p-5 sm:p-6 lg:col-span-4">
          <LanguageDuelArena hoveredLang={hoveredLang} isInView={isInView} />

          <div>
            <span className="mb-3 inline-block border border-[#243049] bg-[#111726] px-2.5 py-1 font-mono text-[10px] tracking-wider text-[#38BDF8] uppercase">
              {isVi ? "NGÔN NGỮ" : "LANGUAGES"}
            </span>
            <div className="space-y-2.5 font-mono text-xs">
              <div
                onMouseEnter={() => setHoveredLang("vi")}
                onMouseLeave={() => setHoveredLang(null)}
                className="flex cursor-default items-center justify-between border-b border-[#243049] pb-2 transition-colors hover:text-[#38BDF8]"
              >
                <span className="text-[#E6EDF7]">
                  {isVi ? "Tiếng Việt" : "Vietnamese"}
                </span>
                <span className="text-[#7B89A6]">
                  {isVi ? "Bản ngữ" : "Native"}
                </span>
              </div>
              <div
                onMouseEnter={() => setHoveredLang("en")}
                onMouseLeave={() => setHoveredLang(null)}
                className="flex cursor-default items-center justify-between transition-colors hover:text-[#38BDF8]"
              >
                <span className="text-[#E6EDF7]">
                  {isVi ? "Tiếng Anh" : "English"}
                </span>
                <span className="text-[#7B89A6]">
                  {isVi ? "Đọc hiểu & Giao tiếp" : "Working"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Crate Readout */}
      <AnimatePresence mode="wait">
        {activeItem && (
          <motion.div
            key={activeItem.id}
            aria-live="polite"
            initial={fxEnabled ? { opacity: 0, y: 6 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={fxEnabled ? { opacity: 0, y: -4 } : undefined}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="flex flex-col justify-between gap-4 border border-[#334366] bg-[#0A0D14] px-5 py-4 sm:flex-row sm:items-center"
          >
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <PixelBadge tone="amber">{activeItem.code}</PixelBadge>
                <span className="inline-flex items-center gap-2 font-mono text-sm font-bold text-[#E6EDF7]">
                  <TechIcon name={activeItem.name} size={17} colored />
                  <span>{activeItem.name}</span>
                </span>
                <span className="font-mono text-xs text-[#7B89A6]">
                  {"// "}
                  {activeItem.category}
                </span>
              </div>
              <p className="text-sm text-[#9AA8C2]">{activeItem.usageContext}</p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {activeItem.usedInProjectIds.length > 0 ? (
                activeItem.usedInProjectIds.map((projId) => (
                  <button
                    key={projId}
                    type="button"
                    onClick={() => handleOpenLinkedProject(projId)}
                    className="pixel-press inline-flex min-h-[38px] items-center gap-2 border-2 border-[#38BDF8] bg-[#38BDF8]/12 px-3 py-1.5 font-mono text-[11px] font-semibold tracking-wider text-[#38BDF8] uppercase hover:bg-[#38BDF8] hover:text-[#090C14]"
                  >
                    <span>
                      {isVi ? "Dùng trong" : "Used in"}{" "}
                      {projectTitles[projId] ?? projId}
                    </span>
                    <span aria-hidden="true">↗</span>
                  </button>
                ))
              ) : (
                <PixelBadge tone="slate">
                  {isVi ? "Môn học & Tự nghiên cứu" : "Coursework & Self-Study"}
                </PixelBadge>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
