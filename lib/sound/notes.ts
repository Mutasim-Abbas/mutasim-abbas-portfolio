/**
 * The notes the room's music is made of. Spec: docs/DESIGN.md §13.6.
 */

/** Equal temperament, A4 = 440 Hz. MIDI note 69 is that A. */
export const midiToHz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
