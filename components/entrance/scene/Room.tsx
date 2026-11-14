"use client";

import { WALL_Z } from "@/lib/scene";
import { INK } from "@/components/entrance/scene/palette";

/** x positions of the faint vertical lines on the wall. */
const GRID_LINES = [-3.6, -2.7, -1.8, -0.9, 0, 0.9, 1.8, 2.7, 3.6];

/**
 * Floor and back wall. The wall carries the same faint vertical grid lines as
 * the site's backdrop (§6 global chrome), so the room and the page read as one
 * place.
 */
export function Room() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color={INK.floor} roughness={0.92} />
      </mesh>

      <mesh position={[0, 2.5, WALL_Z]} receiveShadow>
        <planeGeometry args={[16, 5]} />
        <meshStandardMaterial color={INK.wall} roughness={0.96} />
      </mesh>

      {GRID_LINES.map((x) => (
        <mesh key={x} position={[x, 2.5, WALL_Z + 0.002]}>
          <planeGeometry args={[0.004, 5]} />
          <meshBasicMaterial color={INK.accent} transparent opacity={0.07} />
        </mesh>
      ))}
    </group>
  );
}
