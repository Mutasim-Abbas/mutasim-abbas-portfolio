"use client";

import { useMemo } from "react";
import { Quaternion, Vector3 } from "three";

const UP = new Vector3(0, 1, 0);

type Point = [number, number, number];

type RodProps = {
  from: Point;
  to: Point;
  radius: number;
  color: string;
  metalness?: number;
};

/** A thin cylinder between two points: lamp arms, glove laces. */
export function Rod({ from, to, radius, color, metalness = 0.7 }: RodProps) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new Vector3(...from);
    const b = new Vector3(...to);
    const direction = b.clone().sub(a);
    return {
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new Quaternion().setFromUnitVectors(
        UP,
        direction.clone().normalize()
      ),
      length: direction.length(),
    };
  }, [from, to]);

  return (
    <mesh position={position} quaternion={quaternion} castShadow>
      <cylinderGeometry args={[radius, radius, length, 10]} />
      <meshStandardMaterial color={color} roughness={0.4} metalness={metalness} />
    </mesh>
  );
}
