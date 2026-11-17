/**
 * The 3D entrance: its states, and who gets to see it. Spec: docs/DESIGN.md §13.
 */
import { withBase } from "@/lib/content";

/**
 * boot   — terminal window, scene loading behind it
 * intro  — monitor powers on, camera dollies in
 * desk   — resting view of the desk
 * screen — seated in front of the monitor; the site is interactive
 */
export type Phase = "boot" | "intro" | "desk" | "screen";

export type EntranceAction = "START" | "INTRO_DONE" | "SIT" | "STAND";

/** Legal moves only. Anything not listed leaves the phase where it is. */
const TRANSITIONS: Record<Phase, Partial<Record<EntranceAction, Phase>>> = {
  boot: { START: "intro" },
  // A click during the intro skips straight to the chair.
  intro: { INTRO_DONE: "desk", SIT: "screen" },
  desk: { SIT: "screen" },
  screen: { STAND: "desk" },
};

export function nextPhase(phase: Phase, action: EntranceAction): Phase {
  return TRANSITIONS[phase][action] ?? phase;
}

/** The three things the boot screen waits for. Each is a real event, not a timer. */
export type BootStep = "graphics" | "scene" | "site";
export type BootStatus = Record<BootStep, boolean>;

export const BOOT_PENDING: BootStatus = {
  graphics: false,
  scene: false,
  site: false,
};

export const isBooted = (status: BootStatus) =>
  status.graphics && status.scene && status.site;

/**
 * Posted by the desktop page to the entrance that frames it, when the visitor
 * picks "Stand up" from the desktop's own menu.
 */
export const STAND_MESSAGE = "entrance:stand";

/**
 * Where everyone who cannot or should not get the 3D scene is sent.
 *
 * Two forms, because Next's <Link> adds the base path itself: hand it the
 * route, or the prefix appears twice on GitHub Pages. Plain <a> tags and
 * window.location get the path, which already carries the prefix.
 */
export const PLAIN_SITE_ROUTE = "/site";
export const PLAIN_SITE_PATH = withBase(PLAIN_SITE_ROUTE);

/**
 * Visitors who never see the entrance (§13.4): small viewports, touch-first
 * devices, and anyone who has asked their system for less motion.
 */
export const PLAIN_SITE_QUERY =
  "(max-width: 899px), (pointer: coarse), (prefers-reduced-motion: reduce)";
