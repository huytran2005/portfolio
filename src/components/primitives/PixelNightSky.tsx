"use client";

import { useMotionPreference } from "@/hooks/useMotionPreference";

interface PixelStar {
  id: number;
  x: string;
  y: string;
  size: 2 | 3 | 4;
  color: string;
  twinkle: boolean;
  delay: string;
}

const PIXEL_STARS: PixelStar[] = [
  { id: 1, x: "4%", y: "7%", size: 2, color: "#E6EDF7", twinkle: true, delay: "0s" },
  { id: 2, x: "11%", y: "18%", size: 3, color: "#38BDF8", twinkle: false, delay: "0s" },
  { id: 3, x: "18%", y: "9%", size: 2, color: "#9AA8C2", twinkle: true, delay: "0.7s" },
  { id: 4, x: "25%", y: "26%", size: 2, color: "#E6EDF7", twinkle: false, delay: "0s" },
  { id: 5, x: "32%", y: "12%", size: 4, color: "#FBBF24", twinkle: true, delay: "1.1s" },
  { id: 6, x: "41%", y: "6%", size: 2, color: "#E6EDF7", twinkle: false, delay: "0s" },
  { id: 7, x: "48%", y: "21%", size: 3, color: "#9AA8C2", twinkle: true, delay: "0.4s" },
  { id: 8, x: "56%", y: "11%", size: 2, color: "#38BDF8", twinkle: false, delay: "0s" },
  { id: 9, x: "63%", y: "29%", size: 2, color: "#E6EDF7", twinkle: true, delay: "1.5s" },
  { id: 10, x: "71%", y: "15%", size: 3, color: "#E6EDF7", twinkle: false, delay: "0s" },
  { id: 11, x: "78%", y: "8%", size: 2, color: "#FBBF24", twinkle: true, delay: "0.9s" },
  { id: 12, x: "93%", y: "28%", size: 2, color: "#9AA8C2", twinkle: false, delay: "0s" },
  { id: 13, x: "7%", y: "39%", size: 3, color: "#E6EDF7", twinkle: true, delay: "0.3s" },
  { id: 14, x: "16%", y: "52%", size: 2, color: "#38BDF8", twinkle: false, delay: "0s" },
  { id: 15, x: "29%", y: "44%", size: 2, color: "#9AA8C2", twinkle: true, delay: "1.3s" },
  { id: 16, x: "38%", y: "61%", size: 3, color: "#E6EDF7", twinkle: false, delay: "0s" },
  { id: 17, x: "52%", y: "48%", size: 2, color: "#FBBF24", twinkle: true, delay: "0.6s" },
  { id: 18, x: "66%", y: "57%", size: 2, color: "#E6EDF7", twinkle: false, delay: "0s" },
  { id: 19, x: "74%", y: "42%", size: 4, color: "#38BDF8", twinkle: true, delay: "1.7s" },
  { id: 20, x: "86%", y: "51%", size: 2, color: "#E6EDF7", twinkle: false, delay: "0s" },
  { id: 21, x: "95%", y: "64%", size: 3, color: "#9AA8C2", twinkle: true, delay: "0.8s" },
  { id: 22, x: "9%", y: "74%", size: 2, color: "#E6EDF7", twinkle: false, delay: "0s" },
  { id: 23, x: "21%", y: "86%", size: 3, color: "#FBBF24", twinkle: true, delay: "1.2s" },
  { id: 24, x: "34%", y: "79%", size: 2, color: "#9AA8C2", twinkle: false, delay: "0s" },
  { id: 25, x: "46%", y: "91%", size: 2, color: "#E6EDF7", twinkle: true, delay: "0.5s" },
  { id: 26, x: "59%", y: "76%", size: 3, color: "#38BDF8", twinkle: false, delay: "0s" },
  { id: 27, x: "69%", y: "88%", size: 2, color: "#E6EDF7", twinkle: true, delay: "1.4s" },
  { id: 28, x: "81%", y: "73%", size: 2, color: "#9AA8C2", twinkle: false, delay: "0s" },
  { id: 29, x: "91%", y: "84%", size: 3, color: "#E6EDF7", twinkle: true, delay: "0.2s" },
];

/**
 * Pure-black nocturnal sky backdrop with pixel-art stars and pixel moon.
 * Respects `FX: ON/OFF` and `prefers-reduced-motion: reduce`.
 */
export function PixelNightSky() {
  const { fxEnabled } = useMotionPreference();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-black"
    >
      {/* Pixel Moon & Dithered Moonlight Halo (top-right) */}
      <div className="absolute top-20 right-4 opacity-85 sm:top-24 sm:right-10 md:right-16">
        <div className="relative flex items-center justify-center">
          {/* Stepped pixel moonlight glow */}
          <div
            className="pixelated pointer-events-none absolute h-[768px] w-[768px] sm:h-[960px] sm:w-[960px] md:h-[1152px] md:w-[1152px]"
            style={{
              backgroundImage:
                "radial-gradient(circle, rgba(251,191,36,0.22) 0%, rgba(56,189,248,0.1) 42%, transparent 72%)",
            }}
          />

          {/* 16x16 Crisp Pixel-Art Moon */}
          <svg
            viewBox="0 0 16 16"
            shapeRendering="crispEdges"
            className="pixelated relative h-16 w-16 sm:h-20 sm:w-20"
          >
            {/* Outer moon disc */}
            <rect x="5" y="1" width="6" height="1" fill="#FEF3C7" />
            <rect x="3" y="2" width="10" height="1" fill="#FDE68A" />
            <rect x="2" y="3" width="12" height="2" fill="#FDE68A" />
            <rect x="1" y="5" width="14" height="6" fill="#FBBF24" />
            <rect x="2" y="11" width="12" height="2" fill="#FBBF24" />
            <rect x="3" y="13" width="10" height="1" fill="#F59E0B" />
            <rect x="5" y="14" width="6" height="1" fill="#F59E0B" />

            {/* Subtle pixel craters */}
            <rect x="5" y="4" width="2" height="2" fill="#F59E0B" />
            <rect x="10" y="6" width="2" height="2" fill="#D97706" />
            <rect x="4" y="9" width="2" height="2" fill="#D97706" />
            <rect x="8" y="11" width="2" height="1" fill="#D97706" />

            {/* Pixel sparkle beside moon */}
            <rect x="14" y="2" width="1" height="1" fill="#38BDF8" />
            <rect x="1" y="13" width="1" height="1" fill="#FEF3C7" />
          </svg>
        </div>
      </div>

      {/* Pixel Stars Field */}
      {PIXEL_STARS.map((star) => (
        <span
          key={star.id}
          style={{
            left: star.x,
            top: star.y,
            width: `${star.size}px`,
            height: `${star.size}px`,
            backgroundColor: star.color,
            animationDelay: star.delay,
          }}
          className={`pixelated absolute block ${
            fxEnabled && star.twinkle ? "animate-pixel-blink" : "opacity-80"
          }`}
        />
      ))}
    </div>
  );
}
