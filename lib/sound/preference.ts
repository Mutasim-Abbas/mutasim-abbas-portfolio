/**
 * Remembers that the visitor switched the music off, so the room does not
 * start playing at them again on their next visit.
 */
const KEY = "ma:sound";

export function readMuted(): boolean {
  try {
    return window.localStorage.getItem(KEY) === "off";
  } catch {
    // Storage can be blocked outright; then the choice is simply not kept.
    return false;
  }
}

export function writeMuted(muted: boolean) {
  try {
    if (muted) window.localStorage.setItem(KEY, "off");
    else window.localStorage.removeItem(KEY);
  } catch {
    // As above.
  }
}
