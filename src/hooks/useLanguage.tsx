"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type Locale = "en" | "vi";

const LANG_STORAGE_KEY = "huytran-portfolio-lang";
const LANG_EVENT_NAME = "huytran-lang-change";

function subscribeLang(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === LANG_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(LANG_EVENT_NAME, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(LANG_EVENT_NAME, callback);
  };
}

function getLangSnapshot(): Locale {
  if (typeof window === "undefined") return "en";
  try {
    const val = window.localStorage.getItem(LANG_STORAGE_KEY);
    return val === "vi" ? "vi" : "en";
  } catch {
    return "en";
  }
}

function getLangServerSnapshot(): Locale {
  return "en";
}

interface LanguageContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(
    subscribeLang,
    getLangSnapshot,
    getLangServerSnapshot
  );

  const setLocale = useCallback((next: Locale) => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
      window.dispatchEvent(new Event(LANG_EVENT_NAME));
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <LanguageContext.Provider value={{ locale, setLocale }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used inside <LanguageProvider>");
  }
  return ctx;
}
