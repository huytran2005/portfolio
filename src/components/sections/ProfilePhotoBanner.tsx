"use client";

import { useState } from "react";

interface ProfilePhotoBannerProps {
  src: string;
  alt: string;
  fallbackPath: string;
}

export function ProfilePhotoBanner({
  src,
  alt,
  fallbackPath,
}: ProfilePhotoBannerProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className="absolute inset-0 z-0 flex items-center justify-end bg-[#090C14]"
      data-asset-todo="TODO(asset): optional nocturnal pixel-art workspace backdrop (public/images/hero-lab-bg.png)"
    >
      {failed ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center opacity-70 md:w-3/5">
          <span className="border border-[#FBBF24] bg-[#FBBF24]/15 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-[#FBBF24] uppercase">
            IMAGE UNAVAILABLE
          </span>
          <span className="font-mono text-xs text-[#E6EDF7]">{fallbackPath}</span>
        </div>
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-[center_26%] opacity-80 brightness-90 contrast-105 saturate-75 md:w-[54%] md:[mask-image:linear-gradient(90deg,transparent_0%,rgba(0,0,0,0.75)_28%,#000_58%)]"
        />
      )}

      {/* Nocturnal readability scrim + subtle retro scanlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(9,12,20,0.82)_0%,rgba(9,12,20,0.88)_100%)] md:bg-[linear-gradient(90deg,rgba(9,12,20,0.96)_0%,rgba(9,12,20,0.88)_44%,rgba(9,12,20,0.34)_74%,rgba(9,12,20,0.2)_100%),linear-gradient(180deg,rgba(9,12,20,0.4)_0%,transparent_30%,transparent_72%,rgba(9,12,20,0.7)_100%)]"
      />
      <div aria-hidden="true" className="scanline-scrim pointer-events-none absolute inset-0 opacity-60" />
    </div>
  );
}
