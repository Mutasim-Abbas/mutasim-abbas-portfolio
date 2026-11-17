"use client";

import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { Backdrop } from "@/components/Backdrop";
import { Button } from "@/components/ui/Button";
import {
  isBooted,
  PLAIN_SITE_ROUTE,
  type BootStatus,
  type BootStep,
} from "@/lib/entrance";
import { EASE_OUT } from "@/lib/motion";

const LINES: { step: BootStep; pending: string; done: string }[] = [
  {
    step: "graphics",
    pending: "requesting a WebGL context",
    done: "WebGL context ready",
  },
  { step: "scene", pending: "building the room", done: "room built" },
  {
    step: "site",
    pending: "loading the site onto the monitor",
    done: "site is on the monitor",
  },
];

type BootScreenProps = {
  status: BootStatus;
  onStart: () => void;
};

/**
 * The first thing a desktop visitor sees (§13.1 `boot`). It is plain HTML so it
 * paints before any 3D code arrives, and every line reports something that
 * really happened — there is no timer pretending to be progress.
 */
export function BootScreen({ status, onStart }: BootScreenProps) {
  const ready = isBooted(status);

  return (
    <motion.div
      className="absolute inset-0 z-20 flex items-center justify-center bg-bg px-6"
      initial={false}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7, ease: EASE_OUT }}
    >
      <Backdrop />

      <div className="glass glass--glow relative z-10 w-full max-w-[560px] rounded-lg p-8 sm:p-10">
        <p className="eyebrow">Software Engineering Student</p>
        <h1 className="h2-section mt-3 text-text">
          Mutasim Abbas<span className="text-accent">.</span>
        </h1>

        <div
          className="label-mono mt-8 space-y-2 border-t pt-6 text-text-muted"
          role="status"
          aria-live="polite"
        >
          <p>
            <span className="text-accent">$</span> ./enter
          </p>
          {LINES.map(({ step, pending, done }) => {
            const ok = status[step];
            return (
              <p key={step} className="flex items-baseline gap-3">
                <span
                  className={
                    ok ? "text-accent" : "animate-pulse text-text-muted"
                  }
                >
                  {ok ? "[ ok ]" : "[ .. ]"}
                </span>
                <span className="w-[4.5rem] shrink-0 text-text-body">
                  {step}
                </span>
                <span>{ok ? done : pending}</span>
              </p>
            );
          })}
          <p className={ready ? "text-text" : "invisible"}>
            <span className="text-accent">&gt;</span> ready. the desk is yours.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button onClick={onStart} disabled={!ready}>
            {ready ? (
              <>
                <Check size={18} aria-hidden /> Start
              </>
            ) : (
              "Loading…"
            )}
          </Button>
          <Button href={PLAIN_SITE_ROUTE} variant="ghost">
            Plain site <ArrowRight size={18} aria-hidden />
          </Button>
        </div>

        <p className="label-mono mt-6 text-text-muted">
          Press Enter to start. The room has sound; the music has a switch at
          the top right. The plain site has everything, without the room.
        </p>
      </div>
    </motion.div>
  );
}
