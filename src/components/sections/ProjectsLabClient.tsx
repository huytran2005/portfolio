"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import type { ProjectRecord } from "@/lib/projects";
import { usePixelTransition } from "@/components/transitions/PixelTransitionProvider";
import { PixelBadge } from "@/components/primitives/PixelBadge";
import { PixelPanel } from "@/components/primitives/PixelPanel";
import { TechIcon } from "@/components/primitives/TechIcon";
import { ProjectConstructionStage } from "./ProjectConstructionStage";
import { ProjectDrawer } from "./ProjectDrawer";

interface ProjectsLabClientProps {
  projects: ProjectRecord[];
}

export function ProjectsLabClient({ projects }: ProjectsLabClientProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);
  const { runTransition } = usePixelTransition();

  const selectedProject =
    projects.find((p) => p.id === selectedId) ?? null;

  const openProject = useCallback(
    (projectId: string, opener?: HTMLButtonElement | null) => {
      if (opener) triggerBtnRef.current = opener;
      runTransition(() => setSelectedId(projectId));
    },
    [runTransition]
  );

  const closeProject = useCallback(() => {
    setSelectedId(null);
    window.setTimeout(() => {
      triggerBtnRef.current?.focus();
    }, 0);
  }, []);

  // Allow StackSupplySection crate links to open a project directly
  useEffect(() => {
    const onOpenProject = (event: Event) => {
      const custom = event as CustomEvent<{ projectId?: string }>;
      const id = custom.detail?.projectId;
      if (id && projects.some((p) => p.id === id)) {
        openProject(id);
      }
    };
    window.addEventListener("open-project-lab", onOpenProject);
    return () => window.removeEventListener("open-project-lab", onOpenProject);
  }, [openProject, projects]);

  const currentCounter = `${String(activeIndex + 1).padStart(2, "0")}/${String(
    Math.max(projects.length, 1)
  ).padStart(2, "0")}`;

  return (
    <>
      {projects.length > 1 && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {projects.map((proj, idx) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`border-2 px-3 py-1.5 font-mono text-xs font-semibold tracking-wider uppercase ${
                  idx === activeIndex
                    ? "border-[#38BDF8] bg-[#38BDF8] text-[#090C14]"
                    : "border-[#334366] bg-[#0E1320] text-[#9AA8C2] hover:border-[#38BDF8] hover:text-[#E6EDF7]"
                }`}
              >
                {proj.num}
                {" // "}
                {proj.title}
              </button>
            ))}
          </div>
          <span className="font-pixel text-xs text-[#FBBF24]">
            {currentCounter}
          </span>
        </div>
      )}

      <div
        className={
          projects.length === 1
            ? "grid grid-cols-1"
            : "grid grid-cols-1 gap-6 lg:grid-cols-2"
        }
      >
        {projects.map((project, idx) => {
          const repoHref = project.repoUrl || project.link;
          const isSingle = projects.length === 1;
          return (
            <article
              key={project.id}
              data-project-id={project.id}
              onClick={() => setActiveIndex(idx)}
              className="group"
            >
              <PixelPanel
                surface="panel"
                accent={idx === activeIndex ? "cyan" : "slate"}
                hudLabel={`MISSION_${project.num} // ${project.badge}`}
                hudMeta={
                  project.constructionState === "in-progress"
                    ? project.status
                    : "DEPLOYED"
                }
                className="transition-colors group-hover:border-[#38BDF8]"
              >
                <div
                  className={`grid grid-cols-1 gap-6 p-5 sm:p-7 ${
                    isSingle ? "lg:grid-cols-2 lg:items-stretch" : ""
                  }`}
                >
                  {/* Left: Interactive Construction Stage (~50% width on desktop) */}
                  <div className="min-w-0">
                    <ProjectConstructionStage project={project} />
                  </div>

                  {/* Right: Real Project Information & Actions */}
                  <div className="flex min-w-0 flex-col justify-between gap-5">
                    <div>
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span className="font-pixel text-lg text-[#FBBF24]">
                          {project.num}
                        </span>
                        <PixelBadge tone="solid-cyan">
                          {project.status}
                        </PixelBadge>
                      </div>

                      <h3 className="mb-3 text-[clamp(21px,2.4vw,28px)] leading-tight font-bold tracking-[-0.02em] text-[#E6EDF7]">
                        {project.title}
                      </h3>

                      <p className="mb-4 border-l-4 border-[#FBBF24] bg-[#141B2D]/70 py-2 pl-3.5 text-sm leading-relaxed text-[#E6EDF7]">
                        {project.problem}
                      </p>

                      {/* Verified Metric Chips */}
                      <div className="mb-4 flex flex-wrap gap-2">
                        {project.highlights.length > 0 ? (
                          project.highlights.map((item) => (
                            <span
                              key={item}
                              className="group inline-flex items-center gap-1.5 border border-[#38BDF8]/60 bg-[#38BDF8]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#38BDF8]"
                            >
                              <TechIcon
                                name={item}
                                size={13}
                                hoverBrandColor
                                className="text-[#7DD3FC]"
                              />
                              <span>{item}</span>
                            </span>
                          ))
                        ) : (
                          <>
                            <span className="border border-[#38BDF8]/60 bg-[#38BDF8]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#38BDF8]">
                              {project.weeksLogged} Weeks Logged
                            </span>
                            <span className="border border-[#38BDF8]/60 bg-[#38BDF8]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#38BDF8]">
                              {project.deliverablesCount} Deliverables
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {project.tags.map((tag) => (
                          <PixelBadge key={tag} tone="slate" className="group">
                            <TechIcon name={tag} size={13} hoverBrandColor />
                            <span>{tag}</span>
                          </PixelBadge>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 border-t-2 border-[#243049] pt-4">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openProject(project.id, e.currentTarget);
                        }}
                        className="pixel-press inline-flex min-h-[44px] items-center gap-2 border-2 border-[#38BDF8] bg-[#38BDF8] px-5 py-2.5 font-mono text-xs font-bold tracking-wider text-[#090C14] uppercase shadow-[3px_3px_0px_#03050A] hover:border-[#FBBF24] hover:bg-[#FBBF24]"
                      >
                        <span>Inspect Lab Log</span>
                        <span aria-hidden="true">↗</span>
                      </button>

                      {repoHref && (
                        <a
                          href={repoHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="pixel-press inline-flex min-h-[44px] items-center gap-2 border-2 border-[#334366] bg-[#141B2D] px-4 py-2.5 font-mono text-xs font-semibold tracking-wider text-[#E6EDF7] uppercase shadow-[3px_3px_0px_#03050A] hover:border-[#38BDF8] hover:text-[#38BDF8]"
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
                          onClick={(e) => e.stopPropagation()}
                          className="pixel-press inline-flex min-h-[44px] items-center gap-2 border-2 border-[#FBBF24] bg-[#FBBF24]/14 px-4 py-2.5 font-mono text-xs font-semibold tracking-wider text-[#FBBF24] uppercase hover:bg-[#FBBF24] hover:text-[#090C14]"
                        >
                          <span>Live Demo</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </PixelPanel>
            </article>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {selectedProject && (
          <ProjectDrawer
            key={selectedProject.id}
            project={selectedProject}
            onClose={closeProject}
          />
        )}
      </AnimatePresence>
    </>
  );
}
