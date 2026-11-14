/**
 * The fixed part of the audio graph: where every voice ends up.
 *
 *   music ─► gate ─┬──────────┐
 *                  └─► room ──┼─► master ─► speakers
 *   clicks ────────┴──────────┘
 */
import { impulseResponse, noiseBuffer } from "@/lib/sound/buffers";

/**
 * Bus levels, set by measuring the output in the browser rather than by
 * guessing. The two are separate on purpose: a mouse press peaks near
 * -13 dBFS, and the music sits far underneath it at about -33 dBFS RMS. It
 * was at -27 first, and Mutasim asked for it lower with the clicks left alone.
 */
export const LEVEL = {
  music: 0.16,
  clicks: 0.55,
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
  /**
   * The "Music" switch. It sits after the music bus and before the reverb, so
   * closing it silences the music and its tail and nothing else.
   */
  musicGate: GainNode;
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

  // Straight to the speakers. A limiter sat here at first, as a safety net;
  // measured in the browser, it ducked the first 50 ms after the context
  // started, which is exactly when the click that started it plays. At these
  // levels three clicks can land on top of the music without clipping.
  const master = ctx.createGain();
  master.connect(ctx.destination);

  const music = ctx.createGain();
  music.gain.value = 0;
  const musicGate = ctx.createGain();
  music.connect(musicGate).connect(master);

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
  musicGate.connect(musicSend).connect(room);

  const clicksSend = ctx.createGain();
  clicksSend.gain.value = LEVEL.clicksRoom;
  clicks.connect(clicksSend).connect(room);

  return { ctx, master, music, musicGate, clicks, noise: noiseBuffer(ctx) };
}
