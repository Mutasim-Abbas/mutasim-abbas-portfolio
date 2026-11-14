"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Phase } from "@/lib/entrance";
import { createSound, type Sound } from "@/lib/sound/engine";
import { readMuted, writeMuted } from "@/lib/sound/preference";

/**
 * The room's sound, for the entrance (§13.6): music from START on, and a
 * switch that turns all of it off.
 */
export function useSound(phase: Phase) {
  const sound = useRef<Sound | null>(null);
  // Assumed on until the saved choice has been read, after mounting.
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const engine = createSound();
    sound.current = engine;
    const saved = readMuted();
    engine.setMuted(saved);
    setMuted(saved);
    return () => {
      engine.dispose();
      sound.current = null;
    };
  }, []);

  // The boot screen is silent; the music belongs to the room.
  useEffect(() => {
    sound.current?.setMusic(phase !== "boot");
  }, [phase]);

  const toggle = useCallback(() => {
    const next = !muted;
    setMuted(next);
    writeMuted(next);
    sound.current?.setMuted(next);
  }, [muted]);

  return { muted, toggle };
}
