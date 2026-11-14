/**
 * The notes the room's music is made of. Spec: docs/DESIGN.md §13.6.
 */

/** Equal temperament, A4 = 440 Hz. MIDI note 69 is that A. */
export const midiToHz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export type Chord = {
  name: string;
  /** One low root under the pad, as a MIDI note. */
  bass: number;
  /** Four pad voices, low to high. */
  pad: [number, number, number, number];
};

/**
 * Four chords in C major that never quite land. The upper voices move by a
 * step or two from one chord to the next, so a change is heard as a slow drift
 * rather than as an event. In the third chord the bass supplies the root: the
 * pad alone would be C major.
 */
export const PROGRESSION: Chord[] = [
  { name: "Fmaj7", bass: 41, pad: [53, 57, 60, 64] },
  { name: "Cadd9", bass: 48, pad: [52, 55, 60, 62] },
  { name: "Am7", bass: 45, pad: [52, 55, 60, 64] },
  { name: "Gsus4", bass: 43, pad: [50, 55, 60, 62] },
];

/** How long each chord is held before the next one starts to fade in. */
export const CHORD_SECONDS = 10;

/**
 * C major pentatonic over two octaves, from C5. Every one of these notes sits
 * comfortably on all four chords, so the bell line can pick any of them at any
 * time without sounding wrong.
 */
export const BELL_SCALE = [72, 74, 76, 79, 81, 84, 86, 88];
