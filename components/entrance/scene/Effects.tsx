"use client";

import { EffectComposer, N8AO, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";

/**
 * Ambient occlusion: darkens creases and the places where objects meet — under
 * the keyboard, between the books, where the desk legs touch the floor. Along
 * with soft shadows it is what stops a bright scene looking pasted together.
 *
 * The composer takes over tone mapping from the renderer, so it is reapplied
 * here as the last effect. High tier only (§13.4).
 */
export function Effects() {
  return (
    <EffectComposer multisampling={4} enableNormalPass={false}>
      <N8AO
        aoRadius={0.35}
        distanceFalloff={0.7}
        intensity={2.2}
        quality="medium"
        halfRes
      />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
