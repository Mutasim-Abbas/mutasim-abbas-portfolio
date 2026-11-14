/**
 * The fixed part of the audio graph: where every voice ends up.
 *
 *   music ──┐
 *           ├─► master ─► limiter ─► speakers
 *   clicks ─┘
 */
import { noiseBuffer } from "@/lib/sound/buffers";

/** Bus levels. The music is a bed under the clicks, not a track. */
export const LEVEL = {
  music: 0.3,
  clicks: 0.5,
} as const;

export type Graph = {
  ctx: AudioContext;
  /** Everything passes through here; the mute switch fades it. */
  master: GainNode;
  /** Where the music voices connect. Silent until the music fades itself in. */
  music: GainNode;
  /** Where the click voices connect. */
  clicks: GainNode;
  /** Shared by every click voice. */
  noise: AudioBuffer;
};

/**
 * Creates the audio context and the buses. Browsers only let a context make
 * sound if it was created or resumed inside a click or key press, so this is
 * called from one. Returns null where the Web Audio API does not exist.
 */
export function buildGraph(): Graph | null {
  if (typeof AudioContext === "undefined") return null;
  const ctx = new AudioContext({ latencyHint: "interactive" });

  // A safety net, not an effect: it only works when several clicks land on
  // top of each other.
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -10;
  limiter.knee.value = 6;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.25;
  limiter.connect(ctx.destination);

  const master = ctx.createGain();
  master.connect(limiter);

  const music = ctx.createGain();
  music.gain.value = 0;
  music.connect(master);

  const clicks = ctx.createGain();
  clicks.gain.value = LEVEL.clicks;
  clicks.connect(master);

  return { ctx, master, music, clicks, noise: noiseBuffer(ctx) };
}
