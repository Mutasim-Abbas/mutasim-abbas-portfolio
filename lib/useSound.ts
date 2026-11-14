"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Phase } from "@/lib/entrance";
import { createSound, type Sound } from "@/lib/sound/engine";
import { readMuted, writeMuted } from "@/lib/sound/preference";

/**
 * The room's sound, for the entrance (§13.6): music from START on, clicks
 * always, and a switch that turns the music off.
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

  /**
   * Makes presses and keys in `target` audible, and returns a function that
   * stops listening. The page on the monitor is a window of its own whose
   * events never reach this one, so the entrance passes that in as well.
   */
  const listen = useCallback((target: Window) => {
    const mouseDown = () => {
      sound.current?.wake();
      sound.current?.mouseDown();
    };
    const mouseUp = () => sound.current?.mouseUp();
    const keyDown = (event: KeyboardEvent) => {
      // A held key repeats on screen, but the switch under it clicks once.
      if (event.repeat) return;
      sound.current?.wake();
      sound.current?.keyDown(event.key);
    };
    const keyUp = () => sound.current?.keyUp();

    // In the capture phase, so a handler that stops the event cannot also
    // silence it.
    target.addEventListener("pointerdown", mouseDown, true);
    target.addEventListener("pointerup", mouseUp, true);
    target.addEventListener("keydown", keyDown, true);
    target.addEventListener("keyup", keyUp, true);
    return () => {
      target.removeEventListener("pointerdown", mouseDown, true);
      target.removeEventListener("pointerup", mouseUp, true);
      target.removeEventListener("keydown", keyDown, true);
      target.removeEventListener("keyup", keyUp, true);
    };
  }, []);

  useEffect(() => listen(window), [listen]);

  return { muted, toggle, listen };
}
