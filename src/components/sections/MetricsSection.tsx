import { METRICS } from "@/data/portfolio";
import { PixelPanel } from "@/components/primitives/PixelPanel";
import { PixelCountUp } from "./PixelCountUp";

export function MetricsSection() {
  return (
    <section
      aria-label="Key Metrics"
      className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-10"
    >
      <PixelPanel surface="panel" accent="slate">
        <div className="grid grid-cols-1 divide-y-2 divide-[#243049] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
          {METRICS.map((metric, idx) => (
            <div
              key={metric.id}
              className={`flex min-h-[144px] flex-col justify-between gap-4 p-5 sm:p-6 ${
                idx < 2 ? "sm:border-b-2 sm:border-[#243049] lg:border-b-0" : ""
              } ${idx % 2 === 0 ? "sm:border-r-2 sm:border-[#243049]" : ""} ${
                idx < 3 ? "lg:border-r-2 lg:border-[#243049]" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] tracking-widest text-[#7B89A6] uppercase">
                  {metric.code}
                </span>
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 ${
                    idx % 2 === 0 ? "bg-[#38BDF8]" : "bg-[#FBBF24]"
                  }`}
                />
              </div>

              <div className="font-pixel text-[clamp(28px,3vw,42px)] leading-none text-[#E6EDF7]">
                <PixelCountUp target={metric.count} suffix={metric.suffix} />
              </div>

              <div>
                <div className="text-sm font-semibold text-[#E6EDF7]">
                  {metric.label}
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-[#9AA8C2]">
                  {metric.sub}
                </div>
              </div>
            </div>
          ))}
        </div>
      </PixelPanel>
    </section>
  );
}
