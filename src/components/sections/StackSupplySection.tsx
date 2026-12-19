import { TECH_STACK } from "@/data/portfolio";
import type { ProjectRecord } from "@/lib/projects";
import { PixelBadge } from "@/components/primitives/PixelBadge";
import { RevealGroup, RevealItem } from "@/components/primitives/Reveal";
import { StackCrateGrid } from "./StackCrateGrid";

interface StackSupplySectionProps {
  projects: ProjectRecord[];
}

export function StackSupplySection({ projects }: StackSupplySectionProps) {
  const projectTitles: Record<string, string> = {};
  for (const project of projects) {
    projectTitles[project.id] = `Project ${project.num}`;
  }

  return (
    <section
      id="stack"
      className="mx-auto max-w-[1440px] scroll-mt-24 px-4 pt-24 sm:px-6 lg:px-10 lg:pt-32"
    >
      <RevealGroup staggerMs={55}>
        <RevealItem>
          <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <PixelBadge tone="amber" className="mb-3">
                02 / TECH STACK
              </PixelBadge>
              <h2 className="text-[clamp(32px,4.2vw,52px)] leading-[1.06] font-bold tracking-[-0.025em] text-[#E6EDF7]">
                Tools &amp; <span className="text-[#38BDF8]">Supply Crates</span>
              </h2>
              <p className="mt-3 max-w-[620px] text-sm leading-relaxed text-[#9AA8C2] sm:text-[15px]">
                Languages and tools I practice through university coursework, team projects, and self-study. Select a crate to inspect where it is used.
              </p>
            </div>
          </div>
        </RevealItem>

        <RevealItem yOffset={16}>
          <StackCrateGrid items={TECH_STACK} projectTitles={projectTitles} />
        </RevealItem>
      </RevealGroup>
    </section>
  );
}
