"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import type { ProjectRecord } from "@/lib/projects";
import { withBasePath } from "@/lib/assets";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { EASE_OUT_EXPO, SPRING_SNAPPY } from "@/lib/motion";
import { PixelBadge } from "@/components/primitives/PixelBadge";
import { TechIcon } from "@/components/primitives/TechIcon";

interface ProjectDrawerProps {
  project: ProjectRecord;
  onClose: () => void;
}

export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();
  const motionOn = fxEnabled && !prefersReducedMotion;

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }

      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const repoHref = project.repoUrl || project.link;

  return (
    <motion.div
      initial={motionOn ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      exit={motionOn ? { opacity: 0 } : undefined}
      transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#03050A]/82 p-3 backdrop-blur-sm sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-drawer-title"
        initial={motionOn ? { opacity: 0, scale: 0.97, y: 12 } : false}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={motionOn ? { opacity: 0, scale: 0.97, y: 8 } : undefined}
        transition={motionOn ? SPRING_SNAPPY : { duration: 0 }}
        className="pixel-box pixel-box-cyan relative flex max-h-[90vh] w-full max-w-[960px] flex-col overflow-hidden bg-[#0E1320] text-[#E6EDF7]"
      >
        {/* Top HUD Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#243049] bg-[#090C14] px-4 py-2.5 font-mono text-[11px] tracking-wider uppercase sm:px-6">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#38BDF8]" aria-hidden="true" />
            <span className="text-[#38BDF8]">
              LAB_LOG // PROJECT_{project.num}
            </span>
          </div>
          <span className="text-[#FBBF24]">{project.status}</span>
        </div>

        {/* Scrollable Inner Body */}
        <div className="overflow-y-auto">
          <div className="flex flex-col justify-between gap-5 border-b-2 border-[#243049] bg-[#0E1320] p-5 sm:p-7 md:flex-row md:items-start">
            <div className="min-w-0 flex-1">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="font-pixel text-sm text-[#FBBF24]">
                  {project.num}
                </span>
                <PixelBadge tone="cyan">{project.badge}</PixelBadge>
              </div>
              <h2
                id="project-drawer-title"
                className="mb-3 text-[clamp(22px,3vw,32px)] leading-tight font-bold tracking-[-0.02em] text-[#E6EDF7]"
              >
                {project.title}
              </h2>
              <p className="mb-4 max-w-[640px] text-sm leading-relaxed text-[#9AA8C2]">
                {project.summary}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <PixelBadge key={tag} tone="slate" className="group">
                    <TechIcon name={tag} size={13} hoverBrandColor />
                    <span>{tag}</span>
                  </PixelBadge>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2 md:flex-col md:items-end">
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex h-10 w-10 items-center justify-center border-2 border-[#38BDF8] bg-[#141B2D] font-mono text-lg font-bold text-[#E6EDF7] hover:bg-[#38BDF8] hover:text-[#090C14]"
              >
                ×
              </button>
              {repoHref && (
                <a
                  href={repoHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pixel-press inline-flex min-h-[40px] items-center gap-2 border-2 border-[#334366] bg-[#141B2D] px-3.5 py-1.5 font-mono text-xs font-semibold tracking-wider text-[#E6EDF7] uppercase hover:border-[#38BDF8] hover:text-[#38BDF8]"
                >
                  <TechIcon name="GitHub" size={14} hoverBrandColor />
                  <span>GitHub</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pixel-press inline-flex min-h-[40px] items-center gap-2 border-2 border-[#FBBF24] bg-[#FBBF24] px-3.5 py-1.5 font-mono text-xs font-bold tracking-wider text-[#090C14] uppercase hover:bg-[#38BDF8] hover:border-[#38BDF8]"
                >
                  <span>Live Demo</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>

          {/* Weekly Progress & Technical Decisions */}
          <div className="p-5 sm:p-7">
            <div className="mb-4 flex items-center justify-between gap-2 font-mono text-xs font-semibold tracking-wider text-[#9AA8C2] uppercase">
              <span>WEEKLY PROGRESS &amp; CHALLENGES</span>
              <span className="text-[#38BDF8]">
                {project.weeksLogged} WEEKS · {project.deliverablesCount} FILES
              </span>
            </div>

            {project.weeks.length === 0 ? (
              <div className="border-2 border-[#243049] bg-[#141B2D] p-5 font-mono text-xs text-[#9AA8C2]">
                No weekly progress logs recorded for this project yet.
              </div>
            ) : (
              <div className="divide-y-2 divide-[#243049] border-2 border-[#243049]">
                {project.weeks.map((week, idx) => {
                  const isLatest = idx === project.weeks.length - 1;
                  return (
                    <article
                      key={`${week.week}-${week.date}`}
                      className="grid grid-cols-1 gap-4 bg-[#090C14]/55 p-4 sm:p-5 md:grid-cols-[150px_1fr] md:gap-6"
                    >
                      <div className="flex flex-row items-center justify-between gap-2 md:flex-col md:items-start md:justify-start">
                        <PixelBadge
                          tone={isLatest ? "solid-amber" : "cyan"}
                        >
                          {week.week}
                        </PixelBadge>
                        {week.date && (
                          <span className="font-mono text-xs text-[#7B89A6] tabular-nums">
                            {week.date}
                          </span>
                        )}
                      </div>

                      <div className="flex min-w-0 flex-col gap-4">
                        <div>
                          <div className="mb-1 font-mono text-[11px] font-semibold tracking-wider text-[#38BDF8] uppercase">
                            Work Completed
                          </div>
                          <p className="text-sm leading-relaxed text-[#E6EDF7]">
                            {week.work}
                          </p>
                        </div>

                        {week.challenges && (
                          <div className="border-l-4 border-[#FBBF24] bg-[#141B2D] px-4 py-3">
                            <div className="mb-1 font-mono text-[11px] font-semibold tracking-wider text-[#FBBF24] uppercase">
                              Challenges &amp; Decisions
                            </div>
                            <p className="text-sm leading-relaxed text-[#E6EDF7]">
                              {week.challenges}
                            </p>
                          </div>
                        )}

                        {week.image && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={withBasePath(week.image)}
                            alt={`${project.title} - ${week.week}`}
                            className="max-h-[260px] max-w-full border-2 border-[#243049] object-cover"
                          />
                        )}

                        {week.files.length > 0 && (
                          <div>
                            <div className="mb-2 font-mono text-[11px] font-semibold tracking-wider text-[#9AA8C2] uppercase">
                              Deliverables &amp; Attached Files
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {week.files.map((file) => {
                                const resolvedUrl = withBasePath(file.url);
                                const isDownload = !file.isPreviewable;
                                return (
                                  <a
                                    key={file.url}
                                    href={resolvedUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    download={isDownload ? "" : undefined}
                                    className="pixel-press inline-flex min-h-[38px] max-w-full items-center gap-2 border-2 border-[#334366] bg-[#141B2D] px-3 py-1.5 text-xs font-medium text-[#E6EDF7] hover:border-[#38BDF8] hover:text-[#38BDF8]"
                                  >
                                    <span className="shrink-0 bg-[#38BDF8] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#090C14]">
                                      {file.type}
                                    </span>
                                    <span className="min-w-0 break-words">
                                      {file.name}
                                    </span>
                                    <span
                                      aria-hidden="true"
                                      className="shrink-0 font-mono text-[#FBBF24]"
                                    >
                                      {isDownload ? "↓" : "↗"}
                                    </span>
                                  </a>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
