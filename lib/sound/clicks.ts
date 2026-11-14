/**
 * Mouse and keyboard clicks, synthesised. Spec: docs/DESIGN.md §13.6.
 *
 * A real switch makes two sounds at once: the sharp tick of the contact, and
 * the duller knock of the plastic around it. Here the tick is a few
 * milliseconds of filtered noise, and the knock is a sine that falls in pitch.
 */
import type { Graph } from "@/lib/sound/graph";

type Tick = { hz: number; q: number; seconds: number; level: number };
type Knock = { from: number; to: number; seconds: number; level: number };

function tick(graph: Graph, { hz, q, seconds, level }: Tick) {
  const { ctx, noise, clicks } = graph;
  const now = ctx.currentTime;

  const source = ctx.createBufferSource();
  source.buffer = noise;

  // Which band of the noise gets through decides what it sounds like: high is
  // a small hard switch, low is a wide keycap.
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = hz;
  band.Q.value = q;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(level, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  source.connect(band).connect(gain).connect(clicks);

  // A different slice of the noise every time, so no two clicks are identical.
  const offset = Math.random() * (noise.duration - seconds - 0.01);
  source.start(now, offset, seconds + 0.01);
  source.onended = () => gain.disconnect();
}

function knock(graph: Graph, { from, to, seconds, level }: Knock) {
  const { ctx, clicks } = graph;
  const now = ctx.currentTime;

  const oscillator = ctx.createOscillator();
  oscillator.frequency.setValueAtTime(from, now);
  oscillator.frequency.exponentialRampToValueAtTime(to, now + seconds);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(level, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  oscillator.connect(gain).connect(clicks);

  oscillator.start(now);
  oscillator.stop(now + seconds + 0.01);
  oscillator.onended = () => gain.disconnect();
}

/** A mouse button going down: bright and very short. */
export function mousePress(graph: Graph) {
  tick(graph, { hz: 2600, q: 1.4, seconds: 0.022, level: 0.9 });
  knock(graph, { from: 320, to: 180, seconds: 0.03, level: 0.22 });
}

/**
 * The button coming back up. On a real mouse this is the second half of the
 * "click-click": higher, quieter, and with no knock, because nothing is being
 * pushed into the desk.
 */
export function mouseRelease(graph: Graph) {
  tick(graph, { hz: 3600, q: 1.6, seconds: 0.014, level: 0.4 });
}

/** Up to 15% either way, so a run of keys does not sound like one key repeated. */
const vary = () => 0.85 + Math.random() * 0.3;

/**
 * Keys with a long cap and a stabiliser bar under it. On a real keyboard they
 * sound deeper than the letters; the space bar is the one everybody knows.
 * These are `KeyboardEvent.key` values.
 */
const WIDE_KEYS = new Set([" ", "Enter", "Backspace", "Tab", "Shift", "CapsLock"]);

/** A key going down: lower and a little longer than the mouse. */
export function keyPress(graph: Graph, key: string) {
  if (WIDE_KEYS.has(key)) {
    tick(graph, { hz: 950 * vary(), q: 1, seconds: 0.05, level: 0.75 });
    knock(graph, { from: 150, to: 85, seconds: 0.06, level: 0.4 });
    return;
  }
  tick(graph, { hz: 1500 * vary(), q: 1, seconds: 0.035, level: 0.7 });
  knock(graph, { from: 190, to: 110, seconds: 0.045, level: 0.3 });
}

/** The key springing back: barely there, but typing sounds flat without it. */
export function keyRelease(graph: Graph) {
  tick(graph, { hz: 2300 * vary(), q: 1.2, seconds: 0.016, level: 0.16 });
}
