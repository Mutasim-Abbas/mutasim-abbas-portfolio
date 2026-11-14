/**
 * The one object the page talks to. It owns the audio graph, decides when the
 * room can be heard, and hides the browser's rules about when sound may start.
 * Spec: docs/DESIGN.md §13.6.
 */
import {
  keyPress,
  keyRelease,
  mousePress,
  mouseRelease,
} from "@/lib/sound/clicks";
import { buildGraph, type Graph } from "@/lib/sound/graph";
import { startMusic } from "@/lib/sound/music";

export type Sound = {
  /**
   * Call from inside a click or key press. The first call builds the audio
   * graph; browsers refuse to start one anywhere else.
   */
  wake: () => void;
  setMuted: (muted: boolean) => void;
  /** Whether the music should be playing. It starts as soon as it is allowed. */
  setMusic: (on: boolean) => void;
  mouseDown: () => void;
  mouseUp: () => void;
  /** `key` is the `KeyboardEvent.key` of the key that went down. */
  keyDown: (key: string) => void;
  keyUp: () => void;
  /** Stops everything and gives the audio device back. */
  dispose: () => void;
};

/** Time constant, in seconds, of the fade when sound goes on or off. */
const FADE = 0.06;
/** How long after fading out the audio context is put to sleep. */
const SLEEP_MS = 400;

/**
 * Whether the browser counts the visitor as having just acted. Some keys (Esc,
 * for one) do not count, and a context created on one of those would be
 * refused and logged as a warning. Browsers that cannot say are trusted.
 */
const inGesture = () => navigator.userActivation?.isActive ?? true;

export function createSound(): Sound {
  let graph: Graph | null = null;
  let muted = false;
  /** Whether the master is up, or on its way up. */
  let live = false;
  let sleepTimer = 0;
  let musicWanted = false;
  /** Set while the music is running. */
  let stopMusic: (() => void) | null = null;

  // Nobody is listening to a tab they cannot see.
  const audible = () => !muted && !document.hidden;

  /** Brings the graph into line with what is wanted right now. */
  const sync = () => {
    if (!graph) return;
    const { ctx, master } = graph;
    const want = audible();

    if (want !== live) {
      live = want;
      window.clearTimeout(sleepTimer);
      master.gain.setTargetAtTime(want ? 1 : 0, ctx.currentTime, FADE);
      // A sleeping context uses no CPU and lets go of the audio device.
      if (!want) {
        sleepTimer = window.setTimeout(() => void ctx.suspend(), SLEEP_MS);
      }
    }
    if (want && ctx.state === "suspended") void ctx.resume();

    // The music starts the first time it is both wanted and able to be heard.
    // After that, muting only puts it to sleep; it picks up where it was.
    if (want && musicWanted && !stopMusic) stopMusic = startMusic(graph);
    if (!musicWanted && stopMusic) {
      stopMusic();
      stopMusic = null;
    }
  };

  const wake = () => {
    if (muted) return;
    if (!graph) {
      if (!inGesture()) return;
      graph = buildGraph();
    }
    sync();
  };

  const setMuted = (next: boolean) => {
    muted = next;
    // Switching sound on is itself a click, so the graph may be built here.
    if (next) sync();
    else wake();
  };

  const setMusic = (on: boolean) => {
    musicWanted = on;
    sync();
  };

  /**
   * Plays a click only while the room can be heard. One booked on a sleeping
   * context would not be dropped: it would play late, when the context wakes.
   */
  const click = (play: (graph: Graph) => void) => {
    if (graph && live) play(graph);
  };

  document.addEventListener("visibilitychange", sync);

  const dispose = () => {
    document.removeEventListener("visibilitychange", sync);
    window.clearTimeout(sleepTimer);
    stopMusic?.();
    stopMusic = null;
    void graph?.ctx.close();
    graph = null;
  };

  return {
    wake,
    setMuted,
    setMusic,
    mouseDown: () => click(mousePress),
    mouseUp: () => click(mouseRelease),
    keyDown: (key) => click((target) => keyPress(target, key)),
    keyUp: () => click(keyRelease),
    dispose,
  };
}
