/**
 * The room's music, generated note by note. Spec: docs/DESIGN.md §13.6.
 */
import { CHORD_SECONDS, midiToHz, type Chord } from "@/lib/sound/notes";

type Layer = { type: OscillatorType; cents: number; level: number };

/**
 * Two oscillators a few cents apart for every note. The slow beating between
 * them is what makes a held chord sound alive instead of like a test tone.
 */
const PAD_LAYERS: Layer[] = [
  { type: "sine", cents: -6, level: 1 },
  { type: "triangle", cents: 6, level: 0.45 },
];

/** The root under the pad: plainer, so it grounds the chord without beating. */
const BASS_LAYERS: Layer[] = [
  { type: "sine", cents: 0, level: 1 },
  // The triangle's overtones are what small laptop speakers actually play.
  { type: "triangle", cents: 0, level: 0.3 },
];

/** Seconds to fade a note in and out, and how loud it gets. */
const PAD = { attack: 4, release: 6, level: 0.11, bass: 0.1 } as const;

/**
 * One held note. It swells in, stays for the length of the chord, and fades
 * out underneath the next chord, so there is never a moment where one stops
 * and another begins.
 */
function hold(
  out: AudioNode,
  midi: number,
  at: number,
  level: number,
  layers: Layer[],
  pan = 0
) {
  const ctx = out.context;
  const end = at + CHORD_SECONDS + PAD.release;

  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0, at);
  envelope.gain.linearRampToValueAtTime(level, at + PAD.attack);
  envelope.gain.setValueAtTime(level, at + CHORD_SECONDS);
  envelope.gain.linearRampToValueAtTime(0, end);

  const panner = ctx.createStereoPanner();
  panner.pan.value = pan;
  envelope.connect(panner).connect(out);

  layers.forEach((layer, index) => {
    const oscillator = ctx.createOscillator();
    oscillator.type = layer.type;
    oscillator.frequency.value = midiToHz(midi);
    oscillator.detune.value = layer.cents;

    const gain = ctx.createGain();
    gain.gain.value = layer.level;
    oscillator.connect(gain).connect(envelope);

    oscillator.start(at);
    oscillator.stop(end + 0.05);
    // Let go of the whole voice once it has finished sounding.
    if (index === 0) oscillator.onended = () => panner.disconnect();
  });
}

/**
 * Where each pad voice sits between the left (-1) and right (1) speaker, low
 * voice to high. Neighbouring notes go to opposite sides so the chord is wide
 * without leaning either way.
 */
const PAD_PAN = [-0.5, 0.3, -0.25, 0.55];

/** Starts `chord` at time `at` on the audio clock: four pad voices and a root. */
export function playChord(out: AudioNode, chord: Chord, at: number) {
  chord.pad.forEach((midi, voice) =>
    hold(out, midi, at, PAD.level, PAD_LAYERS, PAD_PAN[voice])
  );
  // The root stays in the middle.
  hold(out, chord.bass, at, PAD.bass, BASS_LAYERS);
}
