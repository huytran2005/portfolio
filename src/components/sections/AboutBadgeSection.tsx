"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { HERO_DATA, SITE_META } from "@/data/portfolio";
import type { ProjectRecord } from "@/lib/projects";
import type { LeetCodeTelemetry } from "@/lib/leetcode";
import { withBasePath } from "@/lib/assets";
import { useLanguage } from "@/hooks/useLanguage";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { PixelBotSprite } from "@/components/primitives/PixelBotSprite";
import { RevealGroup, RevealItem } from "@/components/primitives/Reveal";
import { AboutJourneyConstruction } from "./AboutJourneyConstruction";

interface AboutBadgeSectionProps {
  projects: ProjectRecord[];
  leetcode: LeetCodeTelemetry;
}

/**
 * "About me." section featuring a hanging ID badge suspended by an animated
 * drone bot with pendulum spring physics on hover & float.
 */
export function AboutBadgeSection({
  projects,
  leetcode,
}: AboutBadgeSectionProps) {
  const { locale } = useLanguage();
  const { fxEnabled } = useMotionPreference();
  const [imgError, setImgError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const isVi = locale === "vi";
  const primaryProjectTitle = projects[0]?.title || "SafeFire GIS";

  return (
    <section
      id="about-me"
      className="mx-auto max-w-[1440px] scroll-mt-24 px-4 pt-16 sm:px-6 lg:px-10 lg:pt-24"
    >
      <RevealGroup staggerMs={55}>
        <RevealItem>
          <h2 className="mb-10 text-[clamp(32px,4.2vw,52px)] leading-tight font-bold tracking-[-0.025em] text-[#E6EDF7]">
            {isVi ? "Về tôi." : "About me."}
          </h2>
        </RevealItem>

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left: Hanging ID Badge with Sinusoidal Drone + Pendulum Spring */}
          <RevealItem className="flex flex-col items-center lg:col-span-4" yOffset={16}>
          <motion.div
            animate={
              fxEnabled
                ? {
                    y: [0, -5, 0, -3, 0],
                    x: [0, 3, 0, -3, 0],
                  }
                : { y: 0, x: 0 }
            }
            transition={
              fxEnabled
                ? { duration: 4.8, repeat: Infinity, ease: "easeInOut" }
                : { duration: 0 }
            }
            className="flex flex-col items-center"
          >
            <PixelBotSprite
              variant="drone"
              className="h-8 w-14"
              blinkDelay={0.5}
            />

            {/* Pendulum-swaying Lanyard + ID Card */}
            <motion.div
              style={{ transformOrigin: "top center" }}
              animate={
                fxEnabled
                  ? {
                      rotate: isHovered
                        ? [0, -3.5, 2.5, -1.2, 0]
                        : [-1.2, 1.2, -1.2],
                    }
                  : { rotate: 0 }
              }
              transition={
                fxEnabled
                  ? isHovered
                    ? { duration: 0.9, ease: "easeOut" }
                    : { duration: 4.8, repeat: Infinity, ease: "easeInOut" }
                  : { duration: 0 }
              }
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              className="flex flex-col items-center"
            >
              <svg
                viewBox="0 0 80 34"
                className="h-8 w-20"
                aria-hidden="true"
              >
                <line
                  x1="40"
                  y1="0"
                  x2="16"
                  y2="30"
                  stroke="#38BDF8"
                  strokeWidth="2"
                />
                <line
                  x1="40"
                  y1="0"
                  x2="64"
                  y2="30"
                  stroke="#38BDF8"
                  strokeWidth="2"
                />
                <rect x="10" y="28" width="60" height="5" fill="#7B89A6" />
              </svg>

              {/* Hanging ID Card */}
              <div className="w-full max-w-[320px] border border-[#243049] border-t-2 border-t-[#38BDF8] bg-[#0A0D14] p-6 text-center shadow-[0_12px_32px_rgba(0,0,0,0.85)]">
                <div className="mx-auto mb-5 h-28 w-28 overflow-hidden border-2 border-[#334366] bg-[#111726]">
                  {imgError ? (
                    <div className="flex h-full w-full items-center justify-center font-mono text-xs text-[#9AA8C2]">
                      {SITE_META.handle}
                    </div>
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={withBasePath(HERO_DATA.profileImage)}
                      alt={HERO_DATA.profileAlt}
                      onError={() => setImgError(true)}
                      className="h-full w-full object-cover object-[center_22%]"
                    />
                  )}
                </div>

                <h3 className="text-lg font-bold text-[#E6EDF7]">
                  {SITE_META.fullName}
                </h3>
                <p className="mt-1 font-mono text-xs text-[#38BDF8]">
                  {isVi ? "Thực tập sinh Fullstack" : "Fullstack Intern"}
                </p>
                <p className="mt-1 font-mono text-xs text-[#7B89A6]">
                  {SITE_META.location}
                </p>

                <div className="my-5 border-t border-dashed border-[#243049]" />

                <div className="text-left">
                  <div className="mb-1.5 font-mono text-[10px] font-semibold tracking-widest text-[#38BDF8] uppercase">
                    {isVi ? "ĐANG TÌM KIẾM:" : "LOOKING FOR:"}
                  </div>
                  <p className="text-xs leading-relaxed text-[#9AA8C2]">
                    {isVi
                      ? "Cơ hội thực tập Frontend hoặc Fullstack tại TP.HCM để đóng góp vào sản phẩm thực tế và học hỏi từ đội ngũ kỹ sư giàu kinh nghiệm."
                      : "A Frontend or Fullstack Internship in Ho Chi Minh City where I can contribute to real products and learn from an experienced engineering team."}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
          </RevealItem>

          {/* Right: Bio Prose + Crane Journey Bars */}
          <RevealItem className="flex flex-col gap-6 lg:col-span-8" yOffset={16}>
          <div className="space-y-4 text-sm leading-relaxed text-[#9AA8C2] sm:text-[15px]">
            <p>
              {isVi
                ? "Mình học nhanh nhất qua các bài toán thực tế — từ tìm hiểu nghiệp vụ, phác thảo luồng người dùng cho tới lúc ghép giao diện mượt mà với API."
                : "I learn best by working on real problems—from understanding business needs and mapping user flows to connecting clean interfaces with reliable APIs."}
            </p>
            <p>
              {isVi
                ? `Hiện tại mình đang làm Team Leader cho nhóm 5 bạn phát triển dự án ${primaryProjectTitle} (Học kỳ Doanh nghiệp UTH × Gtel OTS), đi từ khâu phân tích, dựng wireframe cho đến lập trình Web, Mobile và bản đồ GIS.`
                : `Right now, I'm leading a 5-person team on ${primaryProjectTitle} for our Enterprise Semester with UTH × Gtel OTS—taking the project from early requirements and wireframes into active Web, Mobile, and GIS development.`}
            </p>
          </div>

          <AboutJourneyConstruction projects={projects} leetcode={leetcode} />
          </RevealItem>
        </div>
      </RevealGroup>
    </section>
  );
}
