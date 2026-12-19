"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { PixelCurtainCanvas, type CurtainPhase } from "./PixelCurtainCanvas";

const SESSION_KEY = "huytran-initial-reveal-done";

interface PixelTransitionContextValue {
  phase: CurtainPhase;
  isTransitioning: boolean;
  isHeroReady: boolean;
  navigateWithTransition: (href: string) => void;
  runTransition: (action: () => void | Promise<void>) => void;
}

const PixelTransitionContext =
  createContext<PixelTransitionContextValue | null>(null);

export function PixelTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { fxEnabled, prefersReducedMotion } = useMotionPreference();
  const motionOn = fxEnabled && !prefersReducedMotion;

  const [phase, setPhase] = useState<CurtainPhase>("idle");
  const [isHeroReady, setIsHeroReady] = useState<boolean>(true);
  const [showLoadLabel, setShowLoadLabel] = useState<boolean>(false);

  const pendingActionRef = useRef<(() => void | Promise<void>) | null>(null);
  const waitingPathChangeRef = useRef<boolean>(false);
  const safetyTimerRef = useRef<number | null>(null);

  const clearSafetyTimer = useCallback(() => {
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  // Initial page-load curtain reveal (max once per browser session)
  useEffect(() => {
    if (!motionOn || typeof window === "undefined") {
      return;
    }

    let alreadyShown = false;
    try {
      alreadyShown = window.sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      alreadyShown = true;
    }

    if (alreadyShown) {
      return;
    }

    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage errors
    }

    const startId = window.requestAnimationFrame(() => {
      setIsHeroReady(false);
      setPhase("holding");
      setShowLoadLabel(true);
    });

    const holdTimer = window.setTimeout(() => {
      setShowLoadLabel(false);
      setPhase("reveal");
    }, 280);

    // Safety fallback so curtain never stays stuck if JS is throttled
    const maxFallback = window.setTimeout(() => {
      setShowLoadLabel(false);
      setPhase("idle");
      setIsHeroReady(true);
    }, 1200);

    return () => {
      window.cancelAnimationFrame(startId);
      window.clearTimeout(holdTimer);
      window.clearTimeout(maxFallback);
    };
  }, [motionOn]);

  const handleCoverComplete = useCallback(async () => {
    setPhase("holding");
    const action = pendingActionRef.current;
    pendingActionRef.current = null;

    if (action) {
      await action();
    }

    if (waitingPathChangeRef.current) {
      clearSafetyTimer();
      safetyTimerRef.current = window.setTimeout(() => {
        waitingPathChangeRef.current = false;
        setPhase("reveal");
      }, 380);
    } else {
      setPhase("reveal");
    }
  }, [clearSafetyTimer]);

  const handleRevealComplete = useCallback(() => {
    clearSafetyTimer();
    setPhase("idle");
    setIsHeroReady(true);
  }, [clearSafetyTimer]);

  // Trigger reveal promptly once Next.js pathname changes
  useEffect(() => {
    if (!waitingPathChangeRef.current) return;
    waitingPathChangeRef.current = false;
    clearSafetyTimer();
    const id = window.requestAnimationFrame(() => setPhase("reveal"));
    return () => window.cancelAnimationFrame(id);
  }, [pathname, clearSafetyTimer]);

  useEffect(() => () => clearSafetyTimer(), [clearSafetyTimer]);

  const navigateWithTransition = useCallback(
    (href: string) => {
      if (!href || href === pathname) return;

      if (!motionOn) {
        router.push(href);
        return;
      }

      waitingPathChangeRef.current = true;
      pendingActionRef.current = () => {
        router.push(href);
      };
      setPhase("cover");
    },
    [motionOn, pathname, router]
  );

  const runTransition = useCallback(
    (action: () => void | Promise<void>) => {
      if (!motionOn) {
        void action();
        return;
      }

      waitingPathChangeRef.current = false;
      pendingActionRef.current = action;
      setPhase("cover");
    },
    [motionOn]
  );

  const effectiveHeroReady = !motionOn || isHeroReady;

  return (
    <PixelTransitionContext.Provider
      value={{
        phase,
        isTransitioning: phase !== "idle",
        isHeroReady: effectiveHeroReady,
        navigateWithTransition,
        runTransition,
      }}
    >
      {children}
      {motionOn && (
        <>
          <PixelCurtainCanvas
            phase={phase}
            onCoverComplete={handleCoverComplete}
            onRevealComplete={handleRevealComplete}
          />
          {showLoadLabel && (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 z-[10000] flex items-center justify-center"
            >
              <div className="flex flex-col items-center gap-2 font-mono text-xs tracking-widest text-[#E6EDF7] uppercase">
                <span className="font-pixel text-sm text-[#38BDF8]">
                  HUYTRAN.DEV
                </span>
                <span className="text-[10px] text-[#9AA8C2]">
                  LOADING_LAB...
                </span>
              </div>
            </div>
          )}
        </>
      )}
    </PixelTransitionContext.Provider>
  );
}

export function usePixelTransition(): PixelTransitionContextValue {
  const ctx = useContext(PixelTransitionContext);
  if (!ctx) {
    throw new Error(
      "usePixelTransition must be used inside <PixelTransitionProvider>"
    );
  }
  return ctx;
}
