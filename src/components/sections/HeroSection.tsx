"use client";

import { SITE_META } from "@/data/portfolio";
import { useLanguage } from "@/hooks/useLanguage";
import { CopyEmailButton } from "@/components/primitives/CopyEmailButton";
import { TechIcon } from "@/components/primitives/TechIcon";
import { HeroPainterTitle } from "./HeroPainterTitle";
import { HeroStackBuilder } from "./HeroStackBuilder";

export function HeroSection() {
  const { locale } = useLanguage();
  const isVi = locale === "vi";

  return (
    <section
      id="about"
      className="mx-auto flex min-h-[calc(100vh-68px)] max-w-[1440px] scroll-mt-24 items-center px-4 py-12 sm:px-6 lg:px-10"
    >
      <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left: Restored Minimalist Nocturnal Intro + Jetpack Laser Painter Bot */}
        <div className="flex flex-col items-start lg:col-span-7">
          <div className="mb-6 inline-flex items-center gap-2.5 font-mono text-xs tracking-widest text-[#9AA8C2] uppercase">
            <span aria-hidden="true" className="h-2 w-2 bg-[#38BDF8]" />
            <span>
              {isVi
                ? "SẴN SÀNG THỰC TẬP · UTH · TP.HCM"
                : "OPEN TO INTERNSHIP · UTH · HO CHI MINH CITY"}
            </span>
          </div>

          <HeroPainterTitle line1="Tran Gia" line2="Huy." />

          <p className="mt-6 font-mono text-lg font-medium text-[#E6EDF7] sm:text-2xl">
            <span className="text-[#38BDF8]">&gt;</span>{" "}
            {isVi ? "Thực tập sinh Fullstack" : "Fullstack Intern"}
            <span
              aria-hidden="true"
              className="animate-pixel-blink ml-0.5 text-[#38BDF8]"
            >
              _
            </span>
          </p>

          <p className="mt-5 max-w-[540px] text-sm leading-relaxed text-[#9AA8C2] sm:text-base">
            {isVi
              ? "Sinh viên CNTT tại UTH, thích làm những sản phẩm web thực tế — từ giao diện chỉn chu, dễ dùng đến API gọn gàng, chạy ổn định."
              : "IT student at UTH building clean, practical Fullstack web apps—from crafting responsive UIs to shipping reliable backend APIs."}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={SITE_META.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pixel-press inline-flex min-h-[44px] items-center gap-2 border-2 border-[#38BDF8] bg-[#38BDF8] px-5 py-2.5 font-mono text-xs font-bold tracking-wider text-[#090C14] uppercase shadow-[3px_3px_0px_#03050A] hover:border-[#FBBF24] hover:bg-[#FBBF24]"
            >
              <TechIcon name="GitHub" size={14} forceMonochrome />
              <span>GitHub</span>
              <span aria-hidden="true">↗</span>
            </a>

            <a
              href={SITE_META.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pixel-press inline-flex min-h-[44px] items-center gap-2 border-2 border-[#334366] bg-[#0A0D14] px-5 py-2.5 font-mono text-xs font-semibold tracking-wider text-[#E6EDF7] uppercase hover:border-[#38BDF8] hover:text-[#38BDF8]"
            >
              <TechIcon name="LinkedIn" size={14} hoverBrandColor />
              <span>LinkedIn</span>
              <span aria-hidden="true">↗</span>
            </a>

            <a
              href="#stack"
              className="inline-flex min-h-[44px] items-center gap-1.5 px-3 font-mono text-xs text-[#9AA8C2] transition-colors hover:text-[#38BDF8]"
            >
              <span>{isVi ? "Xem công cụ của tôi" : "View my tools"}</span>
              <span aria-hidden="true">↓</span>
            </a>
          </div>

          <div className="mt-5">
            <CopyEmailButton
              email={SITE_META.email}
              defaultLabel={isVi ? "Sao chép" : "Copy"}
              copiedLabel={isVi ? "Đã chép!" : "Copied!"}
              variant="footer"
            />
          </div>
        </div>

        {/* Right: Restored Minimalist `{ ... }` Code Block + Tractor-Beam Bot */}
        <div className="flex justify-start lg:col-span-5 lg:justify-center">
          <HeroStackBuilder />
        </div>
      </div>
    </section>
  );
}
