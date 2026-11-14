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
