"use client";

import { MODELS, Model } from "@/components/entrance/scene/Model";

/**
 * The leather chair (Poly Haven, CC0), pushed back and turned as if someone
 * just stood up. It sits to the left so the camera's path from the resting
 * view into the seat never passes through it.
 */
export function Chair() {
  return (
    <Model
      url={MODELS.chair}
      position={[-0.8, 0, 1.1]}
      rotation-y={-1.1}
      scale={0.9}
    />
  );
}
