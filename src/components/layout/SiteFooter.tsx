import {
  FOOTER_BIO,
  FOOTER_FOCUS,
  NAV_ITEMS,
  SITE_META,
} from "@/data/portfolio";
import { CopyEmailButton } from "@/components/primitives/CopyEmailButton";
import { FooterVolleyballCourt } from "@/components/primitives/FooterVolleyballCourt";
import { TechIcon } from "@/components/primitives/TechIcon";
import { BackToTopButton } from "./BackToTopButton";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer
      id="contact"
      className="relative scroll-mt-24 border-t-2 border-[#243049] bg-[#05070C] text-[#E6EDF7]"
    >
      <div
        aria-hidden="true"
        className="pixel-dither-strip h-5 w-full opacity-75"
      />

      <div className="mx-auto max-w-[1440px] px-4 pt-12 pb-10 sm:px-6 lg:px-10">
        <div className="mb-10 flex items-center gap-3">
          <svg
            viewBox="0 0 24 24"
            shapeRendering="crispEdges"
            className="pixelated h-7 w-7 shrink-0"
            aria-hidden="true"
          >
            <rect width="24" height="24" fill="#0E1320" />
            <rect
              x="1"
              y="1"
              width="22"
              height="22"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2"
            />
            <rect x="5" y="6" width="3" height="12" fill="#E6EDF7" />
            <rect x="8" y="10" width="4" height="3" fill="#E6EDF7" />
            <rect x="12" y="6" width="3" height="12" fill="#E6EDF7" />
            <rect x="16" y="14" width="3" height="4" fill="#FBBF24" />
          </svg>
          <span className="font-pixel text-xs tracking-wider text-[#E6EDF7]">
            {SITE_META.brand}
          </span>
        </div>

        <div className="mb-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-2.5 text-sm text-[#9AA8C2]">
            <h3 className="mb-1 font-mono text-xs font-semibold tracking-wider text-[#E6EDF7] uppercase">
              Navigation
            </h3>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-[#38BDF8]"
              >
                {item.index}
                {" // "}
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex flex-col gap-2.5 text-sm text-[#9AA8C2]">
            <h3 className="mb-1 font-mono text-xs font-semibold tracking-wider text-[#E6EDF7] uppercase">
              Focus
            </h3>
            {FOOTER_FOCUS.map((focus) => (
              <span key={focus}>{focus}</span>
            ))}
          </div>

          <div className="flex flex-col gap-2.5 text-sm text-[#9AA8C2]">
            <h3 className="mb-1 font-mono text-xs font-semibold tracking-wider text-[#E6EDF7] uppercase">
              Connect
            </h3>
            <a
              href={SITE_META.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 transition-colors hover:text-[#38BDF8]"
            >
              <TechIcon
                name="GitHub"
                size={13}
                hoverBrandColor
                className="text-[#7B89A6]"
              />
              <span>GitHub ↗</span>
            </a>
            <a
              href={SITE_META.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 transition-colors hover:text-[#38BDF8]"
            >
              <TechIcon
                name="LinkedIn"
                size={13}
                hoverBrandColor
                className="text-[#7B89A6]"
              />
              <span>LinkedIn ↗</span>
            </a>
            <a
              href={SITE_META.credlyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 transition-colors hover:text-[#38BDF8]"
            >
              <TechIcon
                name="Credly"
                size={13}
                hoverBrandColor
                className="text-[#7B89A6]"
              />
              <span>Credly ↗</span>
            </a>
          </div>

          <div className="flex flex-col gap-2.5 text-sm text-[#9AA8C2]">
            <h3 className="mb-1 font-mono text-xs font-semibold tracking-wider text-[#E6EDF7] uppercase">
              Contact
            </h3>
            <span>{SITE_META.timezoneLabel}</span>
            <CopyEmailButton
              email={SITE_META.email}
              defaultLabel="Copy"
              copiedLabel="Copied!"
              variant="footer"
            />
          </div>
        </div>

        <p className="mb-10 max-w-[580px] text-xs leading-relaxed text-[#9AA8C2]">
          {FOOTER_BIO}
        </p>

        <div className="flex flex-col gap-6 border-b-2 border-[#243049] lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <div className="flex items-end justify-between gap-4 pb-5 lg:pb-6">
            <div
              aria-hidden="true"
              className="font-pixel text-[clamp(24px,5.2vw,54px)] leading-none tracking-tight text-[#E6EDF7] select-none"
            >
              HUYTRAN<span className="text-[#38BDF8]">.</span>
              <span className="text-[#FBBF24]">DEV</span>
            </div>
            <div className="lg:hidden">
              <BackToTopButton />
            </div>
          </div>

          {/* 2v2 Pixel Volleyball Court standing directly on the baseline */}
          <div className="w-full min-w-0 lg:max-w-[520px] lg:flex-1">
            <FooterVolleyballCourt />
          </div>

          <div className="hidden pb-6 lg:block">
            <BackToTopButton />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-6 font-mono text-[11px] text-[#7B89A6]">
          <span>
            © {year} Huy Tran ({SITE_META.handle}). All Rights Reserved.
          </span>
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <span>Retro Pixel Art + Nocturnal Engineering ·</span>
            <span className="group inline-flex items-center gap-1">
              <TechIcon
                name="Next.js"
                size={12}
                hoverBrandColor
                className="text-[#7B89A6]"
              />
              <span>Next.js</span>
            </span>
            <span>&amp;</span>
            <span className="group inline-flex items-center gap-1">
              <TechIcon
                name="Tailwind CSS"
                size={12}
                hoverBrandColor
                className="text-[#7B89A6]"
              />
              <span>Tailwind CSS</span>
            </span>
          </span>
        </div>
      </div>
    </footer>
  );
}
