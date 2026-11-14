"use client";

import { ArrowLeft, ArrowUpRight, Volume2, VolumeX } from "lucide-react";
import { PLAIN_SITE_PATH, type Phase } from "@/lib/entrance";
import { useClock } from "@/lib/useClock";

const pill =
  "label-mono inline-flex min-h-[32px] items-center gap-2 rounded-sm border border-[var(--border-strong)] bg-[rgba(10,16,14,0.72)] px-3 text-text-body backdrop-blur-md";

const control = `${pill} transition-colors duration-200 hover:border-accent hover:text-accent`;

type HudProps = {
  phase: Phase;
  onStand: () => void;
  /** Whether the room's music (§13.6) is switched off. The clicks stay. */
  muted: boolean;
  onToggleSound: () => void;
};

const HINTS: Partial<Record<Phase, string>> = {
  intro: "Click to skip",
  desk: "Click anywhere to sit down",
};

/**
 * The only DOM over the canvas (§13.3): who this is, what time it is, the
 * sound switch, and the two ways out — back to the desk, or to the plain site.
 */
export function Hud({ phase, onStand, muted, onToggleSound }: HudProps) {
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
          {/* A switch, so the label stays "Music" and the state is announced
              as on or off; the icon says the same thing to the eye. It leaves
              the clicks alone — they are the room's own noises, and there is
              no switch on a real desk either. */}
          <button
            type="button"
            role="switch"
            aria-checked={!muted}
            onClick={onToggleSound}
            className={control}
          >
            {muted ? (
              <VolumeX size={14} aria-hidden className="text-text-muted" />
            ) : (
              <Volume2 size={14} aria-hidden className="text-accent" />
            )}
            Music
          </button>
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
