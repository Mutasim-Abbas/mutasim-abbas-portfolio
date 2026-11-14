"use client";

import { DESK } from "@/lib/scene";
import { INK } from "@/components/entrance/scene/palette";

/** Bottom to top. Width × thickness × depth, and a slight twist on the stack. */
const BOOKS = [
  { size: [0.21, 0.03, 0.15], turn: 0.1, cover: "#1f3a2e" },
  { size: [0.19, 0.036, 0.14], turn: -0.09, cover: "#2b2f2d" },
  { size: [0.2, 0.024, 0.145], turn: 0.22, cover: "#d9d4c7" },
] as const;

const BOARD = 0.004;

/**
 * Three stacked books — one for each language Mutasim speaks (Arabic, Turkish,
 * English). Each is a paper block between two cover boards and a spine.
 */
export function Books() {
  let y = DESK.height;

  return (
    <group position={[0.7, 0, -0.22]}>
      {BOOKS.map(({ size: [width, thickness, depth], turn, cover }) => {
        const centre = y + thickness / 2;
        y += thickness;
        return (
          <group key={cover} position={[0, centre, 0]} rotation-y={turn}>
            <mesh position={[0.004, 0, 0]}>
              <boxGeometry
                args={[width - 0.012, thickness - BOARD * 2, depth - 0.008]}
              />
              <meshStandardMaterial color={INK.paper} roughness={1} />
            </mesh>
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                position={[0, (side * (thickness - BOARD)) / 2, 0]}
                castShadow
              >
                <boxGeometry args={[width, BOARD, depth]} />
                <meshStandardMaterial color={cover} roughness={0.7} />
              </mesh>
            ))}
            <mesh position={[-width / 2 + BOARD / 2, 0, 0]} castShadow>
              <boxGeometry args={[BOARD, thickness, depth]} />
              <meshStandardMaterial color={cover} roughness={0.7} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
