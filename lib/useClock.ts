"use client";

import { useEffect, useState } from "react";

/**
 * Local time, minute resolution. Empty until mounted, so the server render and
 * the first client render agree.
 */
export function useClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}
