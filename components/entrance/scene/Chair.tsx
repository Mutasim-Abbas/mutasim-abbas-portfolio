"use client";

import { MODELS, Model } from "@/components/entrance/scene/Model";

/**
 * The leather chair (Poly Haven, CC0), pulled back from the desk and facing
 * it, a few degrees off square as if someone just stood up. The model's front
 * is its -z side, which already points at the desk.
 *
 * It stands a little left of centre so the keyboard and screen stay visible
 * from the resting view, and so the camera's path into the seat passes to its
 * right. The seated camera ends in front of it, so it is never in that view.
 */
export function Chair() {
  return (
    <Model
      url={MODELS.chair}
      position={[-0.32, 0, 1.2]}
      rotation-y={-0.16}
      scale={0.9}
    />
  );
}
