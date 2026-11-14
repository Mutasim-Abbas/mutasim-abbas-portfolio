"use client";

import { useRef } from "react";
import { Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { BackSide, type PointLight } from "three";
import { SCREEN } from "@/lib/scene";
import { INK } from "@/components/entrance/scene/palette";

type LightsProps = {
  /** Whether the monitor is powered. Off during boot, on from the intro. */
  on: boolean;
  castShadow: boolean;
};

/**
 * Studio lighting, built in code so nothing has to be downloaded at runtime.
 *
 * - An environment made of a pale dome and three softboxes lights every surface
 *   from every side and gives the metal and leather something to reflect.
 * - One directional key light casts the only real shadows.
 * - A small green light in front of the screen is the monitor's own spill; it
 *   fades up when the monitor powers on.
 */
export function Lights({ on, castShadow }: LightsProps) {
  const spill = useRef<PointLight>(null);
  const power = useRef(0);

  useFrame((_, delta) => {
    const goal = on ? 1 : 0;
    power.current +=
      (goal - power.current) * (1 - Math.exp(-2.2 * Math.min(delta, 0.05)));
    if (spill.current) spill.current.intensity = 0.35 * power.current;
  });

  return (
    <>
      <Environment resolution={256} frames={1} environmentIntensity={0.55}>
        <mesh scale={60}>
          <sphereGeometry args={[1, 32, 16]} />
          <meshBasicMaterial color="#b0b3af" side={BackSide} />
        </mesh>
        {/* Key softbox: above, left and in front. */}
        <Lightformer
          form="rect"
          intensity={2.5}
          position={[-4, 6, 4]}
          scale={[7, 7, 1]}
          target={[0, 1, 0]}
        />
        {/* Fill from the right, weaker. */}
        <Lightformer
          form="rect"
          intensity={0.8}
          position={[6, 3, 3]}
          scale={[5, 6, 1]}
          target={[0, 1, 0]}
        />
        {/* A strip overhead for a highlight along top edges. */}
        <Lightformer
          form="rect"
          intensity={1.2}
          position={[0, 7, -1]}
          scale={[9, 2, 1]}
          target={[0, 1, 0]}
        />
      </Environment>

      <directionalLight
        position={[-2.8, 4.4, 3.4]}
        intensity={1.6}
        castShadow={castShadow}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
      >
        <orthographicCamera
          attach="shadow-camera"
          args={[-3, 3, 3, -3, 0.5, 14]}
        />
      </directionalLight>

      <pointLight
        ref={spill}
        color={INK.accent}
        position={[0, SCREEN.y - 0.12, SCREEN.z + 0.22]}
        distance={1.2}
        decay={2}
        intensity={0}
      />
    </>
  );
}
