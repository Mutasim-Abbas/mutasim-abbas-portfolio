"use client";

import { DESK } from "@/lib/scene";
import { MODELS, Model } from "@/components/entrance/scene/Model";

/** A small potted succulent (Poly Haven, CC0) to the left of the monitor. */
export function Plant() {
  return (
    <Model
      url={MODELS.plant}
      position={[-0.56, DESK.height, -0.2]}
      rotation-y={0.6}
    />
  );
}
