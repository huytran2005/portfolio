import type { ReactNode } from "react";

type BadgeTone = "slate" | "cyan" | "amber" | "solid-cyan" | "solid-amber";

interface PixelBadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const TONE_CLASS: Record<BadgeTone, string> = {
  slate: "border-[#334366] bg-[#141B2D] text-[#E6EDF7]",
  cyan: "border-[#38BDF8] bg-[#38BDF8]/12 text-[#38BDF8]",
  amber: "border-[#FBBF24] bg-[#FBBF24]/12 text-[#FBBF24]",
  "solid-cyan": "border-[#38BDF8] bg-[#38BDF8] text-[#090C14] font-semibold",
  "solid-amber": "border-[#FBBF24] bg-[#FBBF24] text-[#090C14] font-semibold",
};

export function PixelBadge({
  children,
  tone = "slate",
  className = "",
}: PixelBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[11px] leading-tight tracking-wider uppercase ${TONE_CLASS[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
