"use client";

import { DESK } from "@/lib/scene";
import { MODELS, Model } from "@/components/entrance/scene/Model";

/**
 * The architect's lamp (Poly Haven, CC0), clamped to the back-left of the desk.
 * It is a prop: the room is lit by the studio rig in Lights.tsx.
 */
export function Lamp() {
  return (
    <Model
      url={MODELS.lamp}
      position={[-0.84, DESK.height, -DESK.depth / 2 + 0.06]}
      rotation-y={Math.PI / 2}
    />
  );
}
