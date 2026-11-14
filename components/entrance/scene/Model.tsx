"use client";

import { useLayoutEffect } from "react";
import { useGLTF } from "@react-three/drei";
import type { GroupProps } from "@react-three/fiber";
import type { Mesh } from "three";
import { withBase } from "@/lib/content";

/** The four CC0 models; sources and credits are in public/models/README.md. */
export const MODELS = {
  desk: withBase("/models/desk.glb"),
  lamp: withBase("/models/lamp.glb"),
  plant: withBase("/models/plant.glb"),
  chair: withBase("/models/chair.glb"),
} as const;

type ModelProps = GroupProps & {
  url: string;
};

/**
 * Loads one GLB and makes every mesh in it cast and receive shadows. Suspends
 * while loading, so it has to sit inside a <Suspense>.
 */
export function Model({ url, ...props }: ModelProps) {
  // Draco is switched off: its decoder is fetched from a CDN, and these files
  // use meshopt instead, whose decoder ships in the bundle.
  const { scene } = useGLTF(url, false, true);

  useLayoutEffect(() => {
    scene.traverse((child) => {
      if ((child as Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [scene]);

  return (
    <group {...props}>
      <primitive object={scene} />
    </group>
  );
}

Object.values(MODELS).forEach((url) => useGLTF.preload(url, false, true));
