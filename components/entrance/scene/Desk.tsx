"use client";

import { RoundedBox } from "@react-three/drei";
import { DESK } from "@/lib/scene";
import { INK } from "@/components/entrance/scene/palette";

const LEG_INSET = 0.07;
const LEG_HEIGHT = DESK.height - DESK.thickness;

/**
 * A plain slab desk on two steel frames, built from primitives. It is the
 * stand-in until a CC0 desk model is approved and dropped in (docs/BRIEF.md,
 * "Entrance"); the top surface stays at DESK.height either way.
 */
export function Desk() {
  const legX = DESK.width / 2 - LEG_INSET;
  const legZ = DESK.depth / 2 - LEG_INSET;

  return (
    <group>
      <RoundedBox
        args={[DESK.width, DESK.thickness, DESK.depth]}
        radius={0.008}
        smoothness={3}
        position={[0, DESK.height - DESK.thickness / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={INK.surface} roughness={0.58} />
      </RoundedBox>

      {[-legX, legX].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {[-legZ, legZ].map((z) => (
            <mesh key={z} position={[0, LEG_HEIGHT / 2, z]} castShadow>
              <boxGeometry args={[0.035, LEG_HEIGHT, 0.035]} />
              <meshStandardMaterial
                color={INK.metal}
                roughness={0.4}
                metalness={0.7}
              />
            </mesh>
          ))}
          {/* Foot rail joining the two legs of this frame. */}
          <mesh position={[0, 0.03, 0]} castShadow>
            <boxGeometry args={[0.035, 0.035, legZ * 2]} />
            <meshStandardMaterial
              color={INK.metal}
              roughness={0.4}
              metalness={0.7}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
