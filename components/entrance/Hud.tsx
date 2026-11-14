"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PLAIN_SITE_PATH, type Phase } from "@/lib/entrance";

const pill =
  "label-mono inline-flex min-h-[32px] items-center gap-2 rounded-sm border border-[var(--border-strong)] bg-[rgba(10,16,14,0.72)] px-3 text-text-body backdrop-blur-md";

const control = `${pill} transition-colors duration-200 hover:border-accent hover:text-accent`;

/** Local time, minute resolution. Empty until mounted so SSR and client agree. */
function useClock() {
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

type HudProps = {
  phase: Phase;
  onStand: () => void;
};

const HINTS: Partial<Record<Phase, string>> = {
  intro: "Click to skip",
  desk: "Click anywhere to sit down",
};

/**
 * The only DOM over the canvas (§13.3): who this is, what time it is, and the
 * two ways out — back to the desk, or to the plain site.
 */
export function Hud({ phase, onStand }: HudProps) {
  const time = useClock();
  const hint = HINTS[phase];

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <div className="absolute inset-x-3 top-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className={`${pill} text-text`}>Mutasim Abbas</span>
          <span className={`${pill} hidden lg:inline-flex`}>
            Software Engineering Student
          </span>
          {time && (
            <time className={pill} aria-label={`Local time ${time}`}>
              {time}
            </time>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {phase === "screen" && (
            <button type="button" onClick={onStand} className={control}>
              <ArrowLeft size={14} aria-hidden /> Back to desk
              <kbd className="text-text-muted">Esc</kbd>
            </button>
          )}
          <a href={PLAIN_SITE_PATH} className={control}>
            Plain site <ArrowUpRight size={14} aria-hidden />
          </a>
        </div>
      </div>

      {hint && (
        <p className="absolute inset-x-0 bottom-6 flex justify-center">
          <span className={pill}>{hint}</span>
        </p>
      )}
    </div>
  );
}
