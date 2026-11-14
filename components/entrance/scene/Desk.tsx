"use client";

import { MODELS, Model } from "@/components/entrance/scene/Model";

/**
 * The steel office desk (Poly Haven, CC0). Its top surface is at DESK.height
 * and it is DESK.width × DESK.depth, centred on the origin — lib/scene.ts
 * takes those numbers from the model, not the other way round.
 */
export function Desk() {
  return <Model url={MODELS.desk} />;
}
