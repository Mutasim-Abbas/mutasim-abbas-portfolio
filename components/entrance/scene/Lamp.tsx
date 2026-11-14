"use client";

import { useLayoutEffect } from "react";
import { useGLTF } from "@react-three/drei";
import type { Mesh, MeshStandardMaterial } from "three";
import { DESK } from "@/lib/scene";
import { MODELS, Model } from "@/components/entrance/scene/Model";

/** The painted parts of the lamp; the bulb has its own material. */
const BODY_MATERIAL = "desk_lamp_arm_01";

/**
 * Turns the lamp's orange paint black without losing the wear painted into its
 * texture: the texture is reduced to its brightness, then darkened. Replacing
 * the texture with a flat colour would be simpler and would look like plastic.
 */
function paintBlack(material: MeshStandardMaterial) {
  if (material.userData.paintedBlack) return;
  material.userData.paintedBlack = true;
  material.color.set("#4a4a4a");
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
      diffuseColor.rgb = vec3(dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)));`
    );
  };
  material.customProgramCacheKey = () => "lamp-painted-black";
  material.needsUpdate = true;
}

/**
 * The architect's lamp (Poly Haven, CC0), clamped to the left edge of the desk
 * and leaning in over it. In the model the head is toward -z and the elbow
 * toward +z, so the rotation points -z at the middle of the desk and lets the
 * elbow stick out past the edge, clear of the wall. It is a prop: the room is
 * lit by the studio rig in Lights.tsx.
 */
export function Lamp() {
  const { scene } = useGLTF(MODELS.lamp, false, true);

  useLayoutEffect(() => {
    scene.traverse((child) => {
      const material = (child as Mesh).material as
        | MeshStandardMaterial
        | undefined;
      if (material?.name === BODY_MATERIAL) paintBlack(material);
    });
  }, [scene]);

  return (
    <Model
      url={MODELS.lamp}
      position={[-DESK.width / 2 + 0.02, DESK.height, -0.2]}
      rotation-y={-1.97}
    />
  );
}
