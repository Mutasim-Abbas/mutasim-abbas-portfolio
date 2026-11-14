"use client";

import { useCallback, useEffect, useReducer, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence } from "framer-motion";
import { BootScreen } from "@/components/entrance/BootScreen";
import { Hud } from "@/components/entrance/Hud";
import { detectTier, type Tier } from "@/lib/capability";
import {
  BOOT_PENDING,
  isBooted,
  nextPhase,
  PLAIN_SITE_PATH,
  PLAIN_SITE_QUERY,
  STAND_MESSAGE,
  type BootStep,
} from "@/lib/entrance";
import { useSound } from "@/lib/useSound";

// Browser-only and split out: three.js loads behind the boot screen, never
// before it.
const DeskCanvas = dynamic(() => import("@/components/entrance/DeskCanvas"), {
  ssr: false,
});

/**
 * The 3D entrance (§13). Owns the phase and the boot status; the canvas, the
 * boot screen and the top bar are all driven from here.
 */
export function Entrance() {
  const [phase, dispatch] = useReducer(nextPhase, "boot");
  const [status, setStatus] = useState(BOOT_PENDING);
  // null until the browser has been checked; the canvas waits for it.
  const [tier, setTier] = useState<Tier | null>(null);
  // Music once the room is showing, and a click for every press and key (§13.6).
  const { muted, toggle, listen } = useSound(phase);

  const mark = useCallback((step: BootStep) => {
    setStatus((prev) => (prev[step] ? prev : { ...prev, [step]: true }));
  }, []);

  // Second line of defence behind the pre-paint redirect in app/page.tsx:
  // covers client-side navigation here, and browsers with no WebGL at all.
  useEffect(() => {
    const detected = detectTier();
    if (window.matchMedia(PLAIN_SITE_QUERY).matches || detected === "none") {
      window.location.replace(PLAIN_SITE_PATH);
      return;
    }
    setTier(detected);
  }, []);

  // The desktop on the monitor can ask to stand up from its own menu.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data === STAND_MESSAGE) dispatch("STAND");
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const ready = isBooted(status);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dispatch("STAND");
        return;
      }
      if (event.key !== "Enter") return;
      // Let Enter activate whatever link or button has focus.
      const target = event.target as HTMLElement | null;
      if (target?.closest("a, button")) return;
      if (phase === "boot") {
        if (ready) dispatch("START");
      } else {
        dispatch("SIT");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, ready]);

  return (
    <div className="fixed inset-0 overflow-hidden bg-bg">
      {tier && (
        <DeskCanvas
          phase={phase}
          tier={tier}
          mark={mark}
          dispatch={dispatch}
          listen={listen}
        />
      )}

      {phase !== "boot" && (
        <Hud
          phase={phase}
          onStand={() => dispatch("STAND")}
          muted={muted}
          onToggleSound={toggle}
        />
      )}

      <AnimatePresence>
        {phase === "boot" && (
          <BootScreen status={status} onStart={() => dispatch("START")} />
        )}
      </AnimatePresence>
    </div>
  );
}
