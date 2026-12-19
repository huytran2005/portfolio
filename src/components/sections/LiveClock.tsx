"use client";

import { useEffect, useState } from "react";
import { SITE_META } from "@/data/portfolio";

export function LiveClock() {
  const [time, setTime] = useState<string>("--:--:--");

  useEffect(() => {
    const update = () => {
      setTime(
        new Date().toLocaleTimeString("en-GB", {
          timeZone: SITE_META.timezoneIana,
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };

    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span
      className="border-2 border-[#FBBF24] bg-[#FBBF24] px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-[#090C14] tabular-nums"
      aria-label={`Current local time in Ho Chi Minh City: ${time}`}
    >
      {time}
    </span>
  );
}
