/**
 * Sample data the sound engine generates once, instead of downloading.
 */

/** A stretch of white noise. Every click is a short slice of it. */
export function noiseBuffer(ctx: BaseAudioContext, seconds = 0.5): AudioBuffer {
  const length = Math.ceil(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

/**
 * An impulse response for the reverb: stereo noise that dies away to -60 dB
 * over `seconds`. Convolving a sound with it puts that sound in a room. The
 * two channels are different noise, which is what makes the tail wide.
 */
export function impulseResponse(
  ctx: BaseAudioContext,
  seconds = 2.8
): AudioBuffer {
  const length = Math.ceil(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    let smooth = 0;
    for (let i = 0; i < length; i++) {
      // A one-pole low-pass on the noise: the tail is dark, not hissy.
      smooth += (Math.random() * 2 - 1 - smooth) * 0.35;
      data[i] = smooth * 10 ** (-3 * (i / length));
    }
  }
  return buffer;
}
