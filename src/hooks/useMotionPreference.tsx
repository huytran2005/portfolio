"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const FX_STORAGE_KEY = "huytran-portfolio-fx";
const FX_EVENT_NAME = "huytran-fx-change";

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

/**
 * SSR-safe hook mirroring `(prefers-reduced-motion: reduce)`.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
}

function subscribeFxPref(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (event: StorageEvent) => {
    if (event.key === FX_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(FX_EVENT_NAME, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(FX_EVENT_NAME, callback);
  };
}

function getFxPrefSnapshot(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(FX_STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

function getFxPrefServerSnapshot(): boolean {
  return true;
}

export type WipeTrigger = (onMidpoint?: () => void) => void;

interface MotionContextValue {
  prefersReducedMotion: boolean;
  fxEnabled: boolean;
  toggleFx: () => void;
  triggerWipe: WipeTrigger;
  registerWipeHandler: (handler: WipeTrigger | null) => void;
}

const MotionContext = createContext<MotionContextValue | null>(null);

export function MotionProvider({ children }: { children: ReactNode }) {
  const prefersReducedMotion = useReducedMotion();
  const userFxEnabled = useSyncExternalStore(
    subscribeFxPref,
    getFxPrefSnapshot,
    getFxPrefServerSnapshot
  );
  const wipeHandlerRef = useRef<WipeTrigger | null>(null);

  const fxEnabled = prefersReducedMotion ? false : userFxEnabled;

  const toggleFx = useCallback(() => {
    if (prefersReducedMotion) return;
    const next = !getFxPrefSnapshot();
    try {
      window.localStorage.setItem(FX_STORAGE_KEY, next ? "on" : "off");
      window.dispatchEvent(new Event(FX_EVENT_NAME));
    } catch {
      // Ignore storage failures in restricted browsing modes.
    }
  }, [prefersReducedMotion]);

  const registerWipeHandler = useCallback((handler: WipeTrigger | null) => {
    wipeHandlerRef.current = handler;
  }, []);

  const triggerWipe = useCallback<WipeTrigger>(
    (onMidpoint) => {
      if (!fxEnabled || !wipeHandlerRef.current) {
        onMidpoint?.();
        return;
      }
      wipeHandlerRef.current(onMidpoint);
    },
    [fxEnabled]
  );

  return (
    <MotionContext.Provider
      value={{
        prefersReducedMotion,
        fxEnabled,
        toggleFx,
        triggerWipe,
        registerWipeHandler,
      }}
    >
      {children}
    </MotionContext.Provider>
  );
}

export function useMotionPreference(): MotionContextValue {
  const ctx = useContext(MotionContext);
  if (!ctx) {
    throw new Error("useMotionPreference must be used inside <MotionProvider>");
  }
  return ctx;
}
