"use client";

import { useState } from "react";

interface CopyEmailButtonProps {
  email: string;
  defaultLabel: string;
  copiedLabel?: string;
  variant?: "primary" | "footer";
  className?: string;
}

export function CopyEmailButton({
  email,
  defaultLabel,
  copiedLabel = "Copied!",
  variant = "primary",
  className = "",
}: CopyEmailButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "fallback">("idle");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 1800);
    } catch {
      setStatus("fallback");
    }
  };

  if (variant === "footer") {
    return (
      <button
        type="button"
        onClick={handleCopy}
        aria-live="polite"
        className={`inline-flex min-h-[40px] flex-wrap items-center gap-2 text-left font-mono text-xs text-[#E6EDF7] transition-colors hover:text-[#38BDF8] ${className}`}
      >
        <span className="break-all">{email}</span>
        <span className="border border-[#38BDF8] bg-[#38BDF8]/12 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#38BDF8] uppercase">
          {status === "copied" ? copiedLabel : status === "fallback" ? "Select" : defaultLabel}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      className={`pixel-press inline-flex min-h-[44px] items-center justify-center gap-2.5 border-2 border-[#38BDF8] bg-[#38BDF8] px-5 py-2.5 font-mono text-xs font-bold tracking-wider text-[#090C14] uppercase shadow-[3px_3px_0px_#03050A] hover:bg-[#FBBF24] hover:border-[#FBBF24] ${className}`}
    >
      <span>
        {status === "copied" ? copiedLabel : status === "fallback" ? email : defaultLabel}
      </span>
      <span aria-hidden="true">{status === "copied" ? "✓" : "↗"}</span>
    </button>
  );
}
