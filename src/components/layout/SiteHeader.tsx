"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { useLanguage } from "@/hooks/useLanguage";
import { EASE_OUT_EXPO, SPRING_SNAPPY } from "@/lib/motion";
import { TransitionLink } from "@/components/transitions/TransitionLink";

const NAV_LINKS = [
  { href: "#about", en: "About", vi: "Giới thiệu" },
  { href: "#projects", en: "Projects", vi: "Dự án" },
  { href: "#stack", en: "Tech Stack", vi: "Công nghệ" },
  { href: "#certificates", en: "Certificates", vi: "Chứng chỉ" },
  { href: "#leetcode", en: "LeetCode", vi: "LeetCode" },
  { href: "#contact", en: "Contact", vi: "Liên hệ" },
] as const;

const SPY_IDS = [
  "about",
  "projects",
  "stack",
  "certificates",
  "leetcode",
  "contact",
];

export function SiteHeader() {
  const [activeId, setActiveId] = useState<string>("about");
  const [mobileOpen, setMobileOpen] = useState(false);
  const { fxEnabled, toggleFx, prefersReducedMotion } = useMotionPreference();
  const { locale, setLocale } = useLanguage();

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 320,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const updateActive = () => {
      const scrollPos = window.scrollY + 140;
      let current = "about";
      for (const id of SPY_IDS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = id;
        }
      }
      setActiveId(current);
    };

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    return () => window.removeEventListener("scroll", updateActive);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const motionOn = fxEnabled && !prefersReducedMotion;

  return (
    <header
      id="top"
      className="sticky top-0 z-50 bg-black/85 backdrop-blur-sm"
    >
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Clean Minimalist Brand Mark */}
        <TransitionLink
          href="#about"
          onClick={() => {
            setMobileOpen(false);
            setActiveId("about");
          }}
          aria-label="Huy Tran Home"
          className="inline-flex min-h-[40px] items-center font-mono text-base font-bold tracking-tight text-[#E6EDF7] transition-opacity hover:opacity-85 sm:text-lg"
        >
          <span>huytran</span>
          <span className="text-[#38BDF8]">.dev</span>
        </TransitionLink>

        {/* Right: Minimalist Text Nav + shared layoutId underline + VI / EN + FX */}
        <div className="flex items-center gap-4">
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-5 lg:flex"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeId === item.href.slice(1);
              return (
                <TransitionLink
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    setMobileOpen(false);
                    setActiveId(item.href.slice(1));
                  }}
                  aria-current={isActive ? "location" : undefined}
                  className={`relative py-2 whitespace-nowrap font-mono text-xs transition-colors ${
                    isActive
                      ? "font-semibold text-[#E6EDF7]"
                      : "text-[#7B89A6] hover:text-[#E6EDF7]"
                  }`}
                >
                  <span>{locale === "vi" ? item.vi : item.en}</span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={motionOn ? SPRING_SNAPPY : { duration: 0 }}
                      aria-hidden="true"
                      className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#38BDF8]"
                    />
                  )}
                </TransitionLink>
              );
            })}
          </nav>

          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px bg-[#243049] lg:block"
          />

          {/* Language Switcher VI / EN */}
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center gap-1.5 font-mono text-xs"
          >
            <motion.button
              type="button"
              whileTap={motionOn ? { scale: 0.94 } : undefined}
              onClick={() => setLocale("vi")}
              aria-pressed={locale === "vi"}
              className={`px-1 py-0.5 transition-colors ${
                locale === "vi"
                  ? "font-bold text-[#E6EDF7]"
                  : "text-[#7B89A6] hover:text-[#E6EDF7]"
              }`}
            >
              VI
            </motion.button>
            <span aria-hidden="true" className="text-[#334366]">
              /
            </span>
            <motion.button
              type="button"
              whileTap={motionOn ? { scale: 0.94 } : undefined}
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              className={`px-1 py-0.5 transition-colors ${
                locale === "en"
                  ? "font-bold text-[#E6EDF7]"
                  : "text-[#7B89A6] hover:text-[#E6EDF7]"
              }`}
            >
              EN
            </motion.button>
          </div>

          <motion.button
            type="button"
            whileTap={motionOn ? { scale: 0.95 } : undefined}
            onClick={toggleFx}
            disabled={prefersReducedMotion}
            aria-pressed={fxEnabled}
            title={
              prefersReducedMotion
                ? "Disabled by system reduced-motion"
                : "Toggle animations"
            }
            className={`hidden font-mono text-[11px] transition-colors sm:inline-block ${
              prefersReducedMotion
                ? "cursor-not-allowed text-[#334366]"
                : fxEnabled
                  ? "text-[#FBBF24] hover:text-[#E6EDF7]"
                  : "text-[#7B89A6] hover:text-[#E6EDF7]"
            }`}
          >
            {prefersReducedMotion ? "FX:OS" : fxEnabled ? "FX:ON" : "FX:OFF"}
          </motion.button>

          <motion.button
            type="button"
            whileTap={motionOn ? { scale: 0.94 } : undefined}
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            className="inline-flex h-9 w-9 items-center justify-center font-mono text-base text-[#E6EDF7] hover:text-[#38BDF8] lg:hidden"
          >
            {mobileOpen ? "×" : "≡"}
          </motion.button>
        </div>
      </div>

      {/* Slim Scroll Progress Bar (GPU scaleX) */}
      {motionOn && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
          className="h-[2px] w-full bg-[#38BDF8]/70"
        />
      )}

      {/* Animated Mobile / Tablet Drawer */}
      <AnimatePresence mode="wait">
        {mobileOpen && (
          <motion.nav
            key="mobile-drawer"
            id="mobile-nav-drawer"
            aria-label="Mobile Navigation"
            initial={motionOn ? { opacity: 0, y: -8 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={motionOn ? { opacity: 0, y: -6 } : undefined}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="border-t border-[#243049] bg-black px-4 py-3 lg:hidden"
          >
            <div className="flex flex-col gap-2">
              {NAV_LINKS.map((item) => {
                const isActive = activeId === item.href.slice(1);
                return (
                  <TransitionLink
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      setMobileOpen(false);
                      setActiveId(item.href.slice(1));
                    }}
                    aria-current={isActive ? "location" : undefined}
                    className={`flex min-h-[40px] items-center justify-between px-2 font-mono text-xs ${
                      isActive
                        ? "font-semibold text-[#38BDF8]"
                        : "text-[#9AA8C2]"
                    }`}
                  >
                    <span>{locale === "vi" ? item.vi : item.en}</span>
                    <span aria-hidden="true">→</span>
                  </TransitionLink>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
