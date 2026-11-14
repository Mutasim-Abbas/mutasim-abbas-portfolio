"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { PointLight } from "three";
import { SCREEN } from "@/lib/scene";
import { INK } from "@/components/entrance/scene/palette";

type LightsProps = {
  /** Whether the monitor is powered. Off during boot, on from the intro. */
  on: boolean;
};

/**
 * The monitor is the light source (§13.2): one green light in front of the
 * panel for the desk and keyboard, one behind it to wash the wall. Both fade up
 * together when the monitor powers on. A faint sky light keeps silhouettes
 * readable before that.
 */
export function Lights({ on }: LightsProps) {
  const front = useRef<PointLight>(null);
  const back = useRef<PointLight>(null);
  const power = useRef(0);

  useFrame((_, delta) => {
    const goal = on ? 1 : 0;
    power.current +=
      (goal - power.current) * (1 - Math.exp(-2.2 * Math.min(delta, 0.05)));
    if (front.current) front.current.intensity = 1.3 * power.current;
    if (back.current) back.current.intensity = 2.4 * power.current;
  });

  return (
    <>
      <hemisphereLight args={["#cfe3da", "#050807", 0.55]} />
      <pointLight
        ref={front}
        color={INK.accent}
        position={[0, SCREEN.y - 0.04, SCREEN.z + 0.32]}
        distance={3.4}
        decay={1.7}
        intensity={0}
      />
      <pointLight
        ref={back}
        color={INK.accent}
        position={[0, SCREEN.y + 0.06, SCREEN.z - 0.22]}
        distance={2.8}
        decay={1.8}
        intensity={0}
      />
    </>
  );
}
