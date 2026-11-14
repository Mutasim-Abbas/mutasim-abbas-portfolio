"use client";

import { WALL_Z } from "@/lib/scene";
import { INK } from "@/components/entrance/scene/palette";

/**
 * A pale floor, a pale wall and a baseboard. Both planes run well past the
 * camera's view and fade into the fog, so the room has no visible edges.
 */
export function Room() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color={INK.floor} roughness={0.82} />
      </mesh>

      <mesh position={[0, 3, WALL_Z]} receiveShadow>
        <planeGeometry args={[40, 6]} />
        <meshStandardMaterial color={INK.wall} roughness={0.95} />
      </mesh>

      <mesh position={[0, 0.045, WALL_Z + 0.008]} receiveShadow>
        <boxGeometry args={[40, 0.09, 0.016]} />
        <meshStandardMaterial color={INK.baseboard} roughness={0.7} />
      </mesh>
    </group>
  );
}
