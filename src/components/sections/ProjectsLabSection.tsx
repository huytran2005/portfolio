import type { ProjectRecord } from "@/lib/projects";
import { PixelBadge } from "@/components/primitives/PixelBadge";
import { RevealGroup, RevealItem } from "@/components/primitives/Reveal";
import { ProjectsLabClient } from "./ProjectsLabClient";

interface ProjectsLabSectionProps {
  projects: ProjectRecord[];
}

export function ProjectsLabSection({ projects }: ProjectsLabSectionProps) {
  const countLabel = `01/${String(Math.max(projects.length, 1)).padStart(2, "0")}`;

  return (
    <section
      id="projects"
      className="mx-auto max-w-[1440px] scroll-mt-24 px-4 pt-24 sm:px-6 lg:px-10 lg:pt-32"
    >
      <RevealGroup staggerMs={55}>
        <RevealItem>
          <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <PixelBadge tone="cyan" className="mb-3">
                01 / SELECTED WORKS
              </PixelBadge>
              <h2 className="text-[clamp(32px,4.2vw,52px)] leading-[1.06] font-bold tracking-[-0.025em] text-[#E6EDF7]">
                Featured <span className="text-[#FBBF24]">Projects</span>
              </h2>
              <p className="mt-3 max-w-[620px] text-sm leading-relaxed text-[#9AA8C2] sm:text-[15px]">
                Interactive engineering lab logs — inspect problem framing, weekly milestones, scope trade-offs, and attached project deliverables.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="border-2 border-[#334366] bg-[#0E1320] px-3 py-2 font-pixel text-sm text-[#38BDF8]">
                {countLabel}
              </div>
            </div>
          </div>
        </RevealItem>

        <RevealItem yOffset={16}>
          <ProjectsLabClient projects={projects} />
        </RevealItem>
      </RevealGroup>
    </section>
  );
}
