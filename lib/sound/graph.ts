/**
 * The fixed part of the audio graph: where every voice ends up.
 *
 *   music ──┬──────────┐
 *           └─► room ──┼─► master ─► limiter ─► speakers
 *   clicks ─┴──────────┘
 */
import { impulseResponse, noiseBuffer } from "@/lib/sound/buffers";

/**
 * Bus levels. The music is a bed under the clicks, not a track. Set by
 * measuring the output in the browser: the first values (0.3 and 0.5) put the
 * music at -25 dBFS RMS and a mouse click at -6 dBFS peak, which is a track
 * and a snap. These aim for about -28 and -11.
 */
export const LEVEL = {
  music: 0.22,
  clicks: 0.28,
  /** How much of each bus is also sent through the reverb. */
  musicRoom: 0.55,
  clicksRoom: 0.07,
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

  // One room for everything: the music sends a lot into it, the clicks just
  // enough that they are heard in the same place.
  const room = ctx.createConvolver();
  room.buffer = impulseResponse(ctx);
  room.connect(master);

  const musicSend = ctx.createGain();
  musicSend.gain.value = LEVEL.musicRoom;
  music.connect(musicSend).connect(room);

  const clicksSend = ctx.createGain();
  clicksSend.gain.value = LEVEL.clicksRoom;
  clicks.connect(clicksSend).connect(room);

  return { ctx, master, music, clicks, noise: noiseBuffer(ctx) };
}
