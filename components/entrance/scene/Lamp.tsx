"use client";

import { useMemo } from "react";
import { Object3D, Quaternion, Vector3 } from "three";
import { DESK } from "@/lib/scene";
import { INK } from "@/components/entrance/scene/palette";
import { Rod } from "@/components/entrance/scene/Rod";

type Point = [number, number, number];

const BASE: Point = [-0.7, DESK.height, -0.2];
const ELBOW: Point = [-0.77, DESK.height + 0.34, -0.22];
const HEAD: Point = [-0.5, DESK.height + 0.5, -0.12];
/** Where on the desk the lamp is pointed. */
const AIM: Point = [-0.32, DESK.height, 0.12];

type LampProps = {
  castShadow: boolean;
};

/**
 * An architect's lamp built from primitives — the stand-in until a CC0 model
 * is approved. It is the room's one shadow-casting light, and it is neutral
 * white so green stays the only hue (§13.2).
 */
export function Lamp({ castShadow }: LampProps) {
  // A spot light aims at an object, and that object has to be in the scene.
  const target = useMemo(() => new Object3D(), []);

  // Turn the shade so its open end faces the aim point.
  const shadeQuaternion = useMemo(() => {
    const direction = new Vector3(...AIM).sub(new Vector3(...HEAD)).normalize();
    return new Quaternion().setFromUnitVectors(new Vector3(0, -1, 0), direction);
  }, []);

  return (
    <group>
      <mesh position={[BASE[0], BASE[1] + 0.008, BASE[2]]} castShadow receiveShadow>
        <cylinderGeometry args={[0.07, 0.075, 0.016, 32]} />
        <meshStandardMaterial color={INK.metal} roughness={0.4} metalness={0.7} />
      </mesh>
      <Rod from={BASE} to={ELBOW} radius={0.006} color={INK.metal} />
      <Rod from={ELBOW} to={HEAD} radius={0.006} color={INK.metal} />

      <group position={HEAD} quaternion={shadeQuaternion}>
        <mesh position={[0, -0.03, 0]} castShadow>
          <cylinderGeometry args={[0.022, 0.065, 0.1, 28, 1, true]} />
          <meshStandardMaterial
            color={INK.metal}
            roughness={0.4}
            metalness={0.7}
            side={2}
          />
        </mesh>
        <mesh position={[0, -0.045, 0]}>
          <sphereGeometry args={[0.018, 16, 12]} />
          <meshBasicMaterial color={INK.lamp} />
        </mesh>
      </group>

      <primitive object={target} position={AIM} />
      <spotLight
        position={HEAD}
        target={target}
        color={INK.lamp}
        intensity={4.5}
        angle={0.62}
        penumbra={0.75}
        distance={3}
        decay={1.6}
        castShadow={castShadow}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
      />
    </group>
  );
}
