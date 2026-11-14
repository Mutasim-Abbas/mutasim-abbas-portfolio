/**
 * The room's music, generated note by note. Spec: docs/DESIGN.md §13.6.
 */
import { LEVEL, type Graph } from "@/lib/sound/graph";
import {
  BELL_SCALE,
  CHORD_SECONDS,
  midiToHz,
  PROGRESSION,
  type Chord,
} from "@/lib/sound/notes";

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
function playChord(out: AudioNode, chord: Chord, at: number) {
  chord.pad.forEach((midi, voice) =>
    hold(out, midi, at, PAD.level, PAD_LAYERS, PAD_PAN[voice])
  );
  // The root stays in the middle.
  hold(out, chord.bass, at, PAD.bass, BASS_LAYERS);
}

/** Loudness of a bell, how fast it starts, and how long it rings (seconds). */
const BELL = { level: 0.07, attack: 0.008, decay: 1.1 } as const;

/**
 * [frequency ratio, share of the level]. A fundamental, its octave, and a
 * faint twelfth tuned a hair sharp: just enough to say "struck" rather than
 * "beeped".
 */
const BELL_PARTIALS = [
  [1, 1],
  [2, 0.28],
  [3.01, 0.07],
] as const;

/** One soft bell note at time `at`. `level` is a share of the usual loudness. */
function playBell(out: AudioNode, midi: number, at: number, level = 1) {
  const ctx = out.context;
  const hz = midiToHz(midi);

  for (const [ratio, share] of BELL_PARTIALS) {
    // Higher partials die away first, as they do on a real bar of metal.
    const decay = BELL.decay / ratio;

    const oscillator = ctx.createOscillator();
    oscillator.frequency.value = hz * ratio;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(
      BELL.level * level * share,
      at + BELL.attack
    );
    gain.gain.setTargetAtTime(0, at + BELL.attack, decay);
    oscillator.connect(gain).connect(out);

    oscillator.start(at);
    // Seven time constants down is under a thousandth: silent, so stop there.
    oscillator.stop(at + BELL.attack + decay * 7);
    oscillator.onended = () => gain.disconnect();
  }
}

/** Seconds between bell notes: far enough apart that each one is an event. */
const BELL_GAP = { min: 3, max: 9 } as const;

/**
 * The next bell note: one or two steps up or down the scale from the last one,
 * turning round at either end. Small steps make a line; random leaps would
 * only make noise.
 */
function wander(degree: number) {
  const step = (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.7 ? 1 : 2);
  const next = degree + step;
  return next < 0 || next >= BELL_SCALE.length ? degree - step : next;
}

/** How far ahead of the audio clock notes are booked (seconds)... */
const LOOKAHEAD = 2.5;
/** ...and how often the page checks whether more need booking. */
const TICK_MS = 1000;
/** Seconds the music takes to arrive once it starts. */
const FADE_IN = 5;

/**
 * Starts the music and returns a function that stops it.
 *
 * Notes are booked on the audio clock a little ahead of time, from a timer
 * that only has to wake up now and then: the audio thread plays them on time
 * even while the page is busy drawing the room. While the context is suspended
 * (sound off, tab hidden) its clock stands still, so nothing piles up.
 */
export function startMusic(graph: Graph): () => void {
  const { ctx, music } = graph;
  const start = ctx.currentTime;
  music.gain.cancelScheduledValues(start);
  music.gain.setValueAtTime(0, start);
  music.gain.linearRampToValueAtTime(LEVEL.music, start + FADE_IN);

  // The pad passes through a low-pass that opens and closes very slowly, so
  // the same four chords are never quite the same colour twice. The period is
  // deliberately not a multiple of the chord length.
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 1100;
  filter.Q.value = 0.4;
  filter.connect(music);

  const drift = ctx.createOscillator();
  drift.frequency.value = 1 / 37;
  const depth = ctx.createGain();
  depth.gain.value = 350;
  drift.connect(depth).connect(filter.frequency);
  drift.start();

  let chordAt = start + 0.1;
  let step = 0;
  // The first bell waits until the first chord has arrived underneath it.
  let bellAt = start + FADE_IN + 2;
  let degree = 3;

  const book = () => {
    const now = ctx.currentTime;
    // If the timer was held up for longer than the lookahead, skip the gap
    // rather than play a burst of late notes.
    if (chordAt < now) chordAt = now + 0.1;
    if (bellAt < now) bellAt = now + 0.1;

    while (chordAt < now + LOOKAHEAD) {
      playChord(filter, PROGRESSION[step % PROGRESSION.length], chordAt);
      chordAt += CHORD_SECONDS;
      step++;
    }

    while (bellAt < now + LOOKAHEAD) {
      degree = wander(degree);
      playBell(music, BELL_SCALE[degree], bellAt, 0.6 + Math.random() * 0.4);
      // Now and then a second, quieter note answers the first.
      if (Math.random() < 0.35) {
        degree = wander(degree);
        const answerAt = bellAt + 0.35 + Math.random() * 0.25;
        playBell(music, BELL_SCALE[degree], answerAt, 0.5);
      }
      bellAt += BELL_GAP.min + Math.random() * (BELL_GAP.max - BELL_GAP.min);
    }
  };

  book();
  const timer = window.setInterval(book, TICK_MS);

  return () => {
    window.clearInterval(timer);
    const now = ctx.currentTime;
    music.gain.cancelScheduledValues(now);
    music.gain.setTargetAtTime(0, now, 0.3);
    // Unplug the pad once the fade has made it inaudible.
    window.setTimeout(() => {
      drift.stop();
      filter.disconnect();
    }, 2000);
  };
}
