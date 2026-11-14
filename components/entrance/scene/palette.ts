/**
 * Scene colours. three.js cannot read CSS custom properties, so the tokens the
 * scene needs are mirrored here from app/globals.css (§1.1). Keep them in step.
 */
export const INK = {
  bg: "#070b0a",
  floor: "#0a0f0d",
  wall: "#0c1210",
  surface: "#111815",
  body: "#141b18",
  metal: "#161d1a",
  leather: "#161d1a",
  trim: "#2a332f",
  paper: "#aab3ad",
  accent: "#5ed29c",
  /** The lamp is neutral on purpose: green is the only hue in the room (§13.2). */
  lamp: "#dfe9e4",
} as const;
