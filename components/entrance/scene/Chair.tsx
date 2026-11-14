"use client";

import { MODELS, Model } from "@/components/entrance/scene/Model";

/**
 * The leather chair (Poly Haven, CC0), left of where you sit, with its seat
 * turned toward the desk at an angle — swivelled aside as if someone just
 * stood up from it.
 *
 * The model's front (the open side of the seat) is its +z side, so a turn of
 * nearly half a circle points it at the desk; the remaining half-radian is the
 * swivel toward the monitor.
 *
 * Being on the left keeps it clear of the camera, which comes in from the
 * right and ends in front of the seat, where the chair is out of view.
 */
export function Chair() {
  return (
    <Model
      url={MODELS.chair}
      position={[-0.5, 0, 1.15]}
      rotation-y={Math.PI - 0.5}
      scale={0.9}
    />
  );
}
