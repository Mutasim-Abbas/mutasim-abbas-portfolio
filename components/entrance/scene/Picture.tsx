"use client";

import { useTexture } from "@react-three/drei";
import { SRGBColorSpace } from "three";
import { withBase } from "@/lib/content";
import { WALL_Z } from "@/lib/scene";
import { INK } from "@/components/entrance/scene/palette";

/** Source and credit: public/wall/README.md. 1400 × 817 pixels. */
const PHOTO = withBase("/wall/f15.jpg");

const WIDTH = 0.62;
const HEIGHT = (WIDTH * 817) / 1400;
/** White border around the photo, then the frame around that. */
const MAT = 0.045;
const FRAME = 0.018;
const DEPTH = 0.022;

/**
 * A framed photograph of an F-15 above the clouds, hung over the monitor.
 * Suspends while the photo loads, so it sits inside the scene's <Suspense>.
 */
export function Picture() {
  const photo = useTexture(PHOTO, (texture) => {
    texture.colorSpace = SRGBColorSpace;
    // Keeps the photo sharp when the wall is seen at an angle.
    texture.anisotropy = 8;
  });

  return (
    <group position={[-0.05, 1.64, WALL_Z]}>
      <mesh position={[0, 0, DEPTH / 2]} castShadow>
        <boxGeometry
          args={[
            WIDTH + (MAT + FRAME) * 2,
            HEIGHT + (MAT + FRAME) * 2,
            DEPTH,
          ]}
        />
        <meshStandardMaterial color={INK.body} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, DEPTH + 0.0005]}>
        <planeGeometry args={[WIDTH + MAT * 2, HEIGHT + MAT * 2]} />
        <meshStandardMaterial color={INK.paper} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0, DEPTH + 0.001]}>
        <planeGeometry args={[WIDTH, HEIGHT]} />
        <meshStandardMaterial map={photo} roughness={0.55} />
      </mesh>
    </group>
  );
}
