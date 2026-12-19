import { loadProjects } from "@/lib/projects";
import { loadLeetCodeTelemetry } from "@/lib/leetcode";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutBadgeSection } from "@/components/sections/AboutBadgeSection";
import { ProjectsLabSection } from "@/components/sections/ProjectsLabSection";
import { StackSupplySection } from "@/components/sections/StackSupplySection";
import { CertificatesSection } from "@/components/sections/CertificatesSection";
import { LeetCodeConsistencySection } from "@/components/sections/LeetCodeConsistencySection";

export default async function HomePage() {
  const projects = loadProjects();
  const leetcode = await loadLeetCodeTelemetry();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <AboutBadgeSection projects={projects} leetcode={leetcode} />
        <ProjectsLabSection projects={projects} />
        <StackSupplySection projects={projects} />
        <CertificatesSection />
        <LeetCodeConsistencySection data={leetcode} />
      </main>
      <SiteFooter />
    </div>
  );
}
