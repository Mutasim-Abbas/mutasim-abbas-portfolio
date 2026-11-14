/**
 * Bubble sort, recorded one swap at a time. Drives the bars on the wall of the
 * 3D entrance — a small nod to VisSort.
 */
export type SortFrame = {
  values: number[];
  /** The two positions that were just swapped; null on the first and last frame. */
  active: [number, number] | null;
};

export function bubbleSortFrames(input: readonly number[]): SortFrame[] {
  const values = [...input];
  const frames: SortFrame[] = [{ values: [...values], active: null }];

  for (let end = values.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      if (values[i] > values[i + 1]) {
        [values[i], values[i + 1]] = [values[i + 1], values[i]];
        swapped = true;
        frames.push({ values: [...values], active: [i, i + 1] });
      }
    }
    if (!swapped) break;
  }

  frames.push({ values: [...values], active: null });
  return frames;
}

/** Fisher–Yates. `random` is injectable so the shuffle can be tested. */
export function shuffled(
  input: readonly number[],
  random: () => number = Math.random
): number[] {
  const values = [...input];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}
