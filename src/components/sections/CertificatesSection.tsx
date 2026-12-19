import { CERTIFICATES, SITE_META } from "@/data/portfolio";
import { PixelBadge } from "@/components/primitives/PixelBadge";
import { RevealGroup, RevealItem } from "@/components/primitives/Reveal";
import { TechIcon } from "@/components/primitives/TechIcon";
import { CertAccordion } from "./CertAccordion";

export function CertificatesSection() {
  return (
    <section
      id="certificates"
      className="mx-auto max-w-[1440px] scroll-mt-24 px-4 pt-24 sm:px-6 lg:px-10 lg:pt-32"
    >
      <RevealGroup staggerMs={55}>
        <RevealItem>
          <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <PixelBadge tone="cyan" className="mb-3">
                03 / CERTIFICATIONS
              </PixelBadge>
              <h2 className="text-[clamp(32px,4.2vw,52px)] leading-[1.06] font-bold tracking-[-0.025em] text-[#E6EDF7]">
                Certificates &amp;{" "}
                <span className="text-[#38BDF8]">Credentials</span>
              </h2>
              <p className="mt-3 max-w-[620px] text-sm leading-relaxed text-[#9AA8C2] sm:text-[15px]">
                Foundational Google Cloud skill badges completed through hands-on labs on Google Cloud Skills Boost, verifiable via Credly.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href={SITE_META.credlyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pixel-press inline-flex min-h-[44px] items-center gap-2 border-2 border-[#334366] bg-[#0E1320] px-4 py-2.5 font-mono text-xs font-semibold tracking-wider text-[#E6EDF7] uppercase shadow-[3px_3px_0px_#03050A] hover:border-[#38BDF8] hover:text-[#38BDF8]"
              >
                <TechIcon name="Credly" size={14} hoverBrandColor />
                <span>Credly Profile</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </RevealItem>

        <RevealItem yOffset={16}>
          <CertAccordion items={CERTIFICATES} />
        </RevealItem>
      </RevealGroup>
    </section>
  );
}
