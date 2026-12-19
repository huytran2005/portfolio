"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import type { CertificateItem } from "@/data/portfolio";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { PixelBadge } from "@/components/primitives/PixelBadge";
import { TechIcon } from "@/components/primitives/TechIcon";
import {
  CredlyCornerPolisher,
  RappelWindowCleaner,
} from "./CertificateCleanerBots";

interface CertAccordionProps {
  items: CertificateItem[];
}

function CertBadgeImage({
  src,
  alt,
  isIntermediate,
}: {
  src: string;
  alt: string;
  isIntermediate: boolean;
}) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [state, setState] = useState<"loading" | "loaded" | "error">("loading");

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    if (img.complete) {
      queueMicrotask(() => {
        setState(img.naturalWidth > 0 ? "loaded" : "error");
      });
    }
  }, []);

  const spotlightColor = isIntermediate
    ? "rgba(245, 158, 11, 0.16)"
    : "rgba(56, 189, 248, 0.14)";

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#070B14] p-4 ${
        state === "loading" ? "animate-pixel-shimmer" : ""
      }`}
    >
      {/* Top-down cabinet spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-85 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 8%, ${spotlightColor}, transparent 70%)`,
        }}
      />

      {/* 4 Metallic Corner Mounts */}
      <span aria-hidden="true" className="pointer-events-none absolute top-1.5 left-1.5 h-1.5 w-1.5 bg-[#64748B]" />
      <span aria-hidden="true" className="pointer-events-none absolute top-1.5 right-1.5 h-1.5 w-1.5 bg-[#64748B]" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 h-1.5 w-1.5 bg-[#64748B]" />
      <span aria-hidden="true" className="pointer-events-none absolute right-1.5 bottom-1.5 h-1.5 w-1.5 bg-[#64748B]" />

      {/* Subtle Glass Reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(125deg, rgba(255,255,255,0.05) 0%, transparent 40%, rgba(255,255,255,0.03) 65%, transparent 100%)",
        }}
      />

      {/* Hover Glass Sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-[320%]"
      />

      {/* Recessed Trophy Mount holding the badge cleanly */}
      {state === "error" ? (
        <span className="relative z-10 border-2 border-[#38BDF8] bg-[#141B2D] px-3 py-1.5 font-mono text-xs font-semibold tracking-wider text-[#38BDF8] uppercase">
          GOOGLE CLOUD
        </span>
      ) : (
        <div className="relative z-10 rounded-md bg-white/95 p-2.5 ring-1 ring-white/25 shadow-[0_12px_28px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:scale-[1.03]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            decoding="async"
            onLoad={() => setState("loaded")}
            onError={() => setState("error")}
            className="h-[116px] w-[116px] object-contain opacity-100"
          />
        </div>
      )}
    </div>
  );
}

/**
 * Single Coordinator managing at most 1 Rappel Window-Cleaner Bot (across badges 0..4)
 * and 1 Credly Corner Polisher Bot (strictly in outer corner safe-zone of card 5).
 */
export function CertAccordion({ items }: CertAccordionProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(gridRef, { amount: 0.12 });
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();
  const motionOn = fxEnabled && !prefersReducedMotion;

  const [openId, setOpenId] = useState<string | null>(null);
  const [rappelIndex, setRappelIndex] = useState<number>(0);
  const [cycleId, setCycleId] = useState<number>(0);

  // Debounced hover preference for next cycle (never interrupts mid-retract)
  const preferredNextIndexRef = useRef<number | null>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const badgeCount = items.filter((it) => !it.isSummary).length;

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  const handleCardHover = (idx: number, isSummary?: boolean) => {
    if (!motionOn || isSummary) return;
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
    }
    hoverTimerRef.current = window.setTimeout(() => {
      preferredNextIndexRef.current = idx;
    }, 350);
  };

  const handleCycleComplete = useCallback(() => {
    if (badgeCount <= 0) return;
    setRappelIndex((prev) => {
      const preferred = preferredNextIndexRef.current;
      preferredNextIndexRef.current = null;
      if (preferred !== null && preferred !== prev && preferred < badgeCount) {
        return preferred;
      }
      return (prev + 1) % badgeCount;
    });
    setCycleId((c) => c + 1);
  }, [badgeCount]);

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div
      ref={gridRef}
      className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
    >
      {items.map((cert, idx) => {
        const isOpen = openId === cert.id;
        const isIntermediate = cert.issuer.includes("INTERMEDIATE");
        const isRappelTarget =
          motionOn && isInView && !cert.isSummary && idx === rappelIndex;

        return (
          <article
            key={cert.id}
            tabIndex={0}
            onMouseEnter={() => handleCardHover(idx, cert.isSummary)}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) return;
              toggle(cert.id);
            }}
            onKeyDown={(e) => {
              if ((e.target as HTMLElement).closest("a")) return;
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggle(cert.id);
              }
            }}
            className={`group relative flex min-h-[360px] cursor-pointer flex-col justify-between border p-5 transition-colors focus-visible:border-[#38BDF8] ${
              cert.isSummary
                ? "border-[#F59E0B]/60 bg-[#0E1320] hover:border-[#F59E0B]"
                : isOpen
                  ? "border-[#38BDF8] bg-[#141B2D]"
                  : "border-[#243049] bg-[#0E1320] hover:border-[#38BDF8]/55"
            }`}
          >
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <PixelBadge
                  tone={
                    isOpen
                      ? "solid-amber"
                      : isIntermediate || cert.isSummary
                        ? "amber"
                        : "cyan"
                  }
                >
                  {cert.issuer}
                </PixelBadge>
                <span className="font-mono text-[11px] text-[#9AA8C2] tabular-nums">
                  {cert.date}
                </span>
              </div>

              {/* Strictly Scoped Glass Display Container (`overflow-hidden`) */}
              <div
                data-cert-glass
                className={`relative mb-4 h-[182px] overflow-hidden border ${
                  cert.isSummary ? "border-[#F59E0B]/55" : "border-[#243049]"
                }`}
              >
                {cert.isSummary ? (
                  /* Verified Vault Card (#6) with center safe-zone */
                  <div className="relative flex h-full w-full flex-col items-center justify-center gap-2.5 bg-[#070B14] p-4">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundImage:
                          "radial-gradient(circle at 50% 50%, rgba(245, 158, 11, 0.16), transparent 72%)",
                      }}
                    />
                    <span aria-hidden="true" className="pointer-events-none absolute top-1.5 left-1.5 h-1.5 w-1.5 bg-[#F59E0B]/70" />
                    <span aria-hidden="true" className="pointer-events-none absolute top-1.5 right-1.5 h-1.5 w-1.5 bg-[#F59E0B]/70" />
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 h-1.5 w-1.5 bg-[#F59E0B]/70" />
                    <span aria-hidden="true" className="pointer-events-none absolute right-1.5 bottom-1.5 h-1.5 w-1.5 bg-[#F59E0B]/70" />

                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="2"
                      className="relative z-10 h-7 w-7"
                      aria-hidden="true"
                    >
                      <path d="M12 2.5L19 5.5v6c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10v-6l7-3z" />
                      <path d="M8.8 12.2l2.2 2.2 4.4-4.6" stroke="#F59E0B" />
                    </svg>

                    <span className="relative z-10 font-pixel text-2xl text-[#E6EDF7]">
                      05+
                    </span>

                    <div className="relative z-10 flex items-center gap-1.5" aria-hidden="true">
                      {Array.from({ length: 5 }).map((_, sIdx) => (
                        <span
                          key={sIdx}
                          className={`h-2 w-2 border ${
                            sIdx === 1
                              ? "border-[#F59E0B] bg-[#F59E0B]"
                              : "border-[#38BDF8] bg-[#38BDF8]/80"
                          }`}
                        />
                      ))}
                    </div>

                    <a
                      href={cert.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative z-10 inline-flex items-center gap-1.5 border border-[#F59E0B] bg-[#F59E0B] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#090C14] transition-colors hover:border-[#38BDF8] hover:bg-[#38BDF8]"
                    >
                      <TechIcon name="Credly" size={11} forceMonochrome />
                      <span>CREDLY PUBLIC ↗</span>
                    </a>

                    {/* Bot 2 strictly in outer bottom-left corner safe-zone */}
                    <CredlyCornerPolisher active={motionOn && isInView} />
                  </div>
                ) : (
                  cert.imageUrl && (
                    <CertBadgeImage
                      src={cert.imageUrl}
                      alt={cert.imageAlt ?? cert.title}
                      isIntermediate={isIntermediate}
                    />
                  )
                )}

                {/* Bot 1: Single Active Rappel Window-Cleaner inside `overflow-hidden` */}
                {isRappelTarget && (
                  <RappelWindowCleaner
                    key={`rappel-${cycleId}`}
                    active={isRappelTarget}
                    onCycleComplete={handleCycleComplete}
                  />
                )}
              </div>

              <h3 className="text-[17px] leading-snug font-semibold text-[#E6EDF7]">
                {cert.title}
              </h3>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={motionOn ? { opacity: 0, y: 6 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    exit={motionOn ? { opacity: 0, y: 4 } : undefined}
                    transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                    className="mt-4 flex flex-col items-start gap-3 border-t border-[#243049] pt-4"
                  >
                    <p className="text-sm leading-relaxed text-[#9AA8C2]">
                      {cert.description}
                    </p>
                    <a
                      href={cert.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pixel-press inline-flex min-h-[38px] items-center gap-2 border-2 border-[#38BDF8] bg-[#38BDF8] px-3 py-1.5 font-mono text-[11px] font-bold tracking-wider text-[#090C14] uppercase hover:border-[#FBBF24] hover:bg-[#FBBF24]"
                    >
                      <TechIcon name="Credly" size={13} forceMonochrome />
                      <span>{cert.verifyLabel}</span>
                    </a>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] tracking-wider text-[#7B89A6] uppercase transition-colors group-hover:text-[#9AA8C2]">
                {isOpen ? "DETAILS // OPEN" : "VIEW CREDENTIAL"}
              </span>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(cert.id);
                }}
                aria-label={`${isOpen ? "Collapse" : "Expand"} details for ${cert.shortTitle}`}
                className={`inline-flex h-8 w-8 items-center justify-center border font-mono text-base font-bold transition-colors ${
                  isOpen
                    ? "border-[#FBBF24] bg-[#FBBF24] text-[#090C14]"
                    : "border-[#334366] bg-[#141B2D] text-[#E6EDF7] group-hover:border-[#38BDF8] group-hover:text-[#38BDF8]"
                }`}
              >
                {isOpen ? "×" : "+"}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
