"use client";

import { useLayoutEffect, useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import { Object3D, type InstancedMesh } from "three";
import { DESK } from "@/lib/scene";
import { INK } from "@/components/entrance/scene/palette";

const COLUMNS = 14;
const ROWS = 5;
const PITCH_X = 0.0225;
const PITCH_Z = 0.0205;

/**
 * Keyboard and mouse. The 70 keycaps are one instanced mesh, so they cost a
 * single draw call; they carry a little green emissive, as if backlit by the
 * same light as the screen.
 */
export function Keyboard() {
  const keys = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = keys.current;
    if (!mesh) return;
    const cap = new Object3D();
    let index = 0;
    for (let row = 0; row < ROWS; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        cap.position.set(
          (column - (COLUMNS - 1) / 2) * PITCH_X,
          0.0095,
          (row - (ROWS - 1) / 2) * PITCH_Z
        );
        cap.updateMatrix();
        mesh.setMatrixAt(index++, cap.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      <group position={[-0.03, DESK.height, 0.17]} rotation-x={0.05}>
        <RoundedBox
          args={[0.335, 0.012, 0.118]}
          radius={0.004}
          smoothness={2}
          position={[0, 0.006, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={INK.body} roughness={0.5} metalness={0.3} />
        </RoundedBox>
        <instancedMesh ref={keys} args={[undefined, undefined, COLUMNS * ROWS]}>
          <boxGeometry args={[0.019, 0.006, 0.017]} />
          <meshStandardMaterial
            color={INK.surface}
            roughness={0.6}
            emissive={INK.accent}
            emissiveIntensity={0.06}
          />
        </instancedMesh>
      </group>

      {/* Mouse: a flattened, stretched sphere reads as a mouse at this size. */}
      <mesh
        position={[0.27, DESK.height + 0.012, 0.19]}
        scale={[0.03, 0.016, 0.05]}
        castShadow
      >
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color={INK.body} roughness={0.4} metalness={0.3} />
      </mesh>
    </group>
  );
}
