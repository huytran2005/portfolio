"use client";

import type { ComponentProps, MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePixelTransition } from "./PixelTransitionProvider";

type TransitionLinkProps = ComponentProps<typeof Link>;

const EXTERNAL_RE = /^(https?:|mailto:|tel:)/i;

/**
 * Drop-in `next/link` wrapper triggering the Multi-layer Pixel Dither Curtain
 * for internal route navigations while preserving modifier clicks, external links,
 * and same-page `#hash` scrolling.
 */
export function TransitionLink({
  href,
  onClick,
  target,
  ...rest
}: TransitionLinkProps) {
  const pathname = usePathname();
  const { navigateWithTransition, runTransition } = usePixelTransition();

  const hrefStr = typeof href === "string" ? href : (href.pathname ?? "");

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;

    // Preserve standard browser behavior for modifier clicks / new tabs / external links
    if (
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      target === "_blank" ||
      EXTERNAL_RE.test(hrefStr)
    ) {
      return;
    }

    // Same-page hash navigation: smoothly scroll with optional micro curtain or native jump
    if (hrefStr.startsWith("#")) {
      const targetEl = document.getElementById(hrefStr.slice(1));
      if (targetEl) {
        e.preventDefault();
        runTransition(() => {
          targetEl.scrollIntoView({ behavior: "instant" });
          window.history.replaceState(null, "", hrefStr);
        });
      }
      return;
    }

    if (hrefStr === pathname) {
      e.preventDefault();
      return;
    }

    e.preventDefault();
    navigateWithTransition(hrefStr);
  };

  return <Link href={href} target={target} onClick={handleClick} {...rest} />;
}
