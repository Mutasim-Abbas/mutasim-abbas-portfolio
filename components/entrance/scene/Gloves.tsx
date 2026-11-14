"use client";

import { WALL_Z } from "@/lib/scene";
import { INK } from "@/components/entrance/scene/palette";
import { Rod } from "@/components/entrance/scene/Rod";

type Point = [number, number, number];

/** Top of each cuff, relative to the hook. The two hang at different lengths. */
const CUFFS: { at: Point; lean: number; thumb: 1 | -1 }[] = [
  { at: [-0.062, -0.2, 0.03], lean: 0.2, thumb: -1 },
  { at: [0.058, -0.25, 0.045], lean: -0.16, thumb: 1 },
];

/**
 * A pair of boxing gloves hung by their laces on a wall hook — four years in
 * the ring. No CC0 glove model exists on the sources this project allows, so
 * they are built from primitives: a cuff, a padded fist and a thumb.
 */
export function Gloves() {
  return (
    <group position={[0.92, 1.62, WALL_Z]}>
      {/* The hook: a peg out of the wall. */}
      <mesh position={[0, 0, 0.025]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.007, 0.007, 0.05, 12]} />
        <meshStandardMaterial color={INK.metal} roughness={0.35} metalness={0.9} />
      </mesh>

      {CUFFS.map(({ at, lean, thumb }) => (
        <group key={thumb}>
          <Rod
            from={[0, 0, 0.04]}
            to={at}
            radius={0.0025}
            color={INK.lace}
            metalness={0}
          />
          <group position={at} rotation-z={lean}>
            <mesh position={[0, -0.035, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.044, 0.07, 24]} />
              <meshStandardMaterial color={INK.cuff} roughness={0.6} />
            </mesh>
            <mesh position={[0, -0.14, 0.004]} scale={[1, 1.22, 0.92]} castShadow>
              <sphereGeometry args={[0.07, 28, 20]} />
              <meshPhysicalMaterial
                color={INK.leather}
                roughness={0.42}
                clearcoat={0.5}
                clearcoatRoughness={0.35}
              />
            </mesh>
            <mesh
              position={[thumb * 0.058, -0.115, 0.03]}
              scale={[1, 1.55, 1]}
              rotation-z={thumb * -0.25}
              castShadow
            >
              <sphereGeometry args={[0.03, 20, 16]} />
              <meshPhysicalMaterial
                color={INK.leather}
                roughness={0.42}
                clearcoat={0.5}
                clearcoatRoughness={0.35}
              />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
