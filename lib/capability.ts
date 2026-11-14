/**
 * What the visitor's machine can render. Decides whether the 3D entrance runs
 * at all, and how much it is allowed to cost when it does (§13.4).
 */
export type Tier = "none" | "mid" | "high";

type NavigatorWithMemory = Navigator & { deviceMemory?: number };

export function detectTier(): Tier {
  if (typeof document === "undefined") return "mid";

  const probe = document.createElement("canvas");
  const gl = probe.getContext("webgl2") ?? probe.getContext("webgl");
  if (!gl) return "none";

  const cores = navigator.hardwareConcurrency ?? 4;
  // Chrome-only; other browsers report nothing, which we treat as "enough".
  const memory = (navigator as NavigatorWithMemory).deviceMemory ?? 8;

  return cores >= 8 && memory >= 8 ? "high" : "mid";
}
