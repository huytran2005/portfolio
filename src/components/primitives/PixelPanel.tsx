import type { ReactNode } from "react";

type PanelSurface = "void" | "panel" | "elevated" | "scrim";
type CornerAccent = "cyan" | "amber" | "slate" | "none";

interface PixelPanelProps {
  children: ReactNode;
  className?: string;
  surface?: PanelSurface;
  accent?: CornerAccent;
  hudLabel?: string;
  hudMeta?: string;
  id?: string;
}

const SURFACE_CLASS: Record<PanelSurface, string> = {
  void: "bg-[#090C14]",
  panel: "bg-[#0E1320]",
  elevated: "bg-[#141B2D]",
  scrim: "bg-[#0E1320]/90 backdrop-blur-sm",
};

const BORDER_CLASS: Record<CornerAccent, string> = {
  cyan: "pixel-box-cyan",
  amber: "pixel-box-amber",
  slate: "pixel-box-strong",
  none: "",
};

const CORNER_DOT_CLASS: Record<Exclude<CornerAccent, "none">, string> = {
  cyan: "bg-[#38BDF8]",
  amber: "bg-[#FBBF24]",
  slate: "bg-[#7B89A6]",
};

export function PixelPanel({
  children,
  className = "",
  surface = "panel",
  accent = "slate",
  hudLabel,
  hudMeta,
  id,
}: PixelPanelProps) {
  return (
    <div
      id={id}
      className={`pixel-box ${SURFACE_CLASS[surface]} ${BORDER_CLASS[accent]} ${className}`}
    >
      {accent !== "none" && (
        <>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -top-[3px] -left-[3px] z-10 h-[6px] w-[6px] ${CORNER_DOT_CLASS[accent]}`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -top-[3px] -right-[3px] z-10 h-[6px] w-[6px] ${CORNER_DOT_CLASS[accent]}`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -bottom-[3px] -left-[3px] z-10 h-[6px] w-[6px] ${CORNER_DOT_CLASS[accent]}`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -right-[3px] -bottom-[3px] z-10 h-[6px] w-[6px] ${CORNER_DOT_CLASS[accent]}`}
          />
        </>
      )}

      {(hudLabel || hudMeta) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#243049] bg-[#090C14]/80 px-4 py-2 font-mono text-[11px] font-medium tracking-wider uppercase">
          <span className="inline-flex items-center gap-2 text-[#E6EDF7]">
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 ${
                accent === "amber" ? "bg-[#FBBF24]" : "bg-[#38BDF8]"
              }`}
            />
            {hudLabel}
          </span>
          {hudMeta && <span className="text-[#9AA8C2]">{hudMeta}</span>}
        </div>
      )}

      {children}
    </div>
  );
}
