"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionPreference } from "@/hooks/useMotionPreference";

interface PixelCountUpProps {
  target: number;
  suffix?: string;
}

export function PixelCountUp({ target, suffix = "" }: PixelCountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const { fxEnabled } = useMotionPreference();
  const [display, setDisplay] = useState<number>(target);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || !fxEnabled || hasAnimatedRef.current) return;

    let rafId: number | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || hasAnimatedRef.current) {
          return;
        }
        hasAnimatedRef.current = true;
        observer.disconnect();

        const duration = 680;
        const start = performance.now();

        const step = (now: number) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplay(Math.round(eased * target));
          if (progress < 1) {
            rafId = requestAnimationFrame(step);
          }
        };

        rafId = requestAnimationFrame(step);
      },
      { threshold: 0.25 }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [fxEnabled, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {fxEnabled ? display : target}
      {suffix}
    </span>
  );
}
