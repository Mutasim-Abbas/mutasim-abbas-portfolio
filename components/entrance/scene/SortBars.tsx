"use client";

import { useEffect, useState } from "react";
import { WALL_Z } from "@/lib/scene";
import { bubbleSortFrames, shuffled, type SortFrame } from "@/lib/sortFrames";
import { INK } from "@/components/entrance/scene/palette";

const COUNT = 14;
const BAR_WIDTH = 0.026;
const PITCH = 0.042;
const UNIT_HEIGHT = 0.019;
const SORTED = Array.from({ length: COUNT }, (_, i) => i + 1);

/** Milliseconds between swaps, and how long a finished sort is left to stand. */
const STEP_MS = 420;
const REST_MS = 3200;

type SortBarsProps = {
  /** Stops the animation while the visitor is seated and it is off-screen. */
  running: boolean;
};

/**
 * A row of bars on the wall that keeps sorting itself: shuffle, bubble sort,
 * rest, repeat. It is VisSort's column view as an object in the room.
 */
export function SortBars({ running }: SortBarsProps) {
  // Starts sorted so the server and the first client render agree.
  const [frames, setFrames] = useState<SortFrame[]>(() => [
    { values: SORTED, active: null },
  ]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!running) return;
    const last = index >= frames.length - 1;
    const id = window.setTimeout(
      () => {
        if (last) {
          setFrames(bubbleSortFrames(shuffled(SORTED)));
          setIndex(0);
        } else {
          setIndex(index + 1);
        }
      },
      last ? REST_MS : STEP_MS
    );
    return () => window.clearTimeout(id);
  }, [running, index, frames]);

  const { values, active } = frames[Math.min(index, frames.length - 1)];
  const width = COUNT * PITCH;

  return (
    <group position={[-0.72, 1.52, WALL_Z + 0.014]}>
      <mesh position={[0, -0.006, 0]} castShadow>
        <boxGeometry args={[width + 0.03, 0.012, 0.024]} />
        <meshStandardMaterial color={INK.metal} roughness={0.4} metalness={0.7} />
      </mesh>

      {values.map((value, slot) => {
        const height = 0.03 + value * UNIT_HEIGHT;
        const lit = active?.includes(slot) ?? false;
        return (
          <mesh
            castShadow
            // Keyed by slot: the bars stay put and trade heights, as in VisSort.
            key={slot}
            position={[(slot - (COUNT - 1) / 2) * PITCH, height / 2, 0]}
          >
            <boxGeometry args={[BAR_WIDTH, height, 0.012]} />
            <meshStandardMaterial
              color={INK.accent}
              emissive={INK.accent}
              emissiveIntensity={lit ? 1.1 : 0.25}
              roughness={0.45}
            />
          </mesh>
        );
      })}
    </group>
  );
}
