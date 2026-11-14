"use client";

import { useEffect, useRef } from "react";
import { Html, RoundedBox } from "@react-three/drei";
import { DESKTOP_PATH } from "@/lib/desktop";
import type { Phase } from "@/lib/entrance";
import { DESK, SCREEN } from "@/lib/scene";
import { INK } from "@/components/entrance/scene/palette";

const BEZEL = 0.012;
const BODY_DEPTH = 0.028;

/**
 * drei's <Html transform> maps 40 CSS pixels to one world unit. This is the
 * group scale that makes a frame `pixelHeight` tall exactly as tall as the
 * panel.
 */
const PIXELS_PER_UNIT = 40;

type MonitorProps = {
  phase: Phase;
  /** CSS size of the site frame; see screenPixels() in lib/scene.ts. */
  pixels: { width: number; height: number };
  onSiteLoad: () => void;
  onEscape: () => void;
  /** Makes the clicks and keys of a window audible; see useSound (§13.6). */
  listen: (target: Window) => () => void;
};

/**
 * The monitor, and on its glass a live page (§13.2): the desktop at /desktop
 * (§14). It is a real iframe placed in 3D, not a texture — inert until the
 * visitor sits down, then it clicks, scrolls and focuses like any page.
 */
export function Monitor({
  phase,
  pixels,
  onSiteLoad,
  onEscape,
  listen,
}: MonitorProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const on = phase !== "boot";
  const seated = phase === "screen";

  // Hand keyboard focus to the site on sitting down, and take it back on
  // standing up, so arrow keys and Tab go where the visitor is looking.
  useEffect(() => {
    if (seated) frame.current?.focus({ preventScroll: true });
    else frame.current?.blur();
  }, [seated]);

  // Key presses inside the frame never reach this document, so Esc has to be
  // listened for in there. Same origin, so that is allowed.
  const escape = useRef(onEscape);
  escape.current = onEscape;
  const handleLoad = () => {
    const site = frame.current?.contentWindow;
    site?.addEventListener("keydown", (event) => {
      if (event.key === "Escape") escape.current();
    });
    // The same goes for its clicks and keys: without this, the computer would
    // be the one silent thing in the room.
    if (site) listen(site);
    onSiteLoad();
  };

  const standHeight = SCREEN.y - SCREEN.height / 2 - BEZEL - DESK.height;

  return (
    <group position={[0, SCREEN.y, SCREEN.z]}>
      <RoundedBox
        args={[SCREEN.width + BEZEL * 2, SCREEN.height + BEZEL * 2, BODY_DEPTH]}
        radius={0.007}
        smoothness={3}
        position={[0, 0, -BODY_DEPTH / 2 - 0.001]}
        castShadow
      >
        <meshPhysicalMaterial color={INK.body} roughness={0.4} clearcoat={0.35} clearcoatRoughness={0.3} />
      </RoundedBox>

      {/* The dark glass, visible until the site fades in over it. */}
      <mesh position={[0, 0, -0.0005]}>
        <planeGeometry args={[SCREEN.width, SCREEN.height]} />
        <meshBasicMaterial color="#020403" />
      </mesh>

      <Html
        transform
        scale={(SCREEN.height * PIXELS_PER_UNIT) / pixels.height}
        zIndexRange={[5, 0]}
        pointerEvents={seated ? "auto" : "none"}
      >
        <div
          style={{
            position: "relative",
            width: pixels.width,
            height: pixels.height,
            overflow: "hidden",
            background: INK.bg,
            opacity: on ? 1 : 0,
            transition: "opacity 1100ms ease 500ms",
          }}
        >
          <iframe
            ref={frame}
            src={DESKTOP_PATH}
            title="Mutasim Abbas — desktop"
            tabIndex={seated ? 0 : -1}
            onLoad={handleLoad}
            style={{ display: "block", width: "100%", height: "100%", border: 0 }}
          />
          {/* A soft reflection across the glass. Purely decorative. */}
          <div
            aria-hidden
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              background:
                "linear-gradient(115deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 32%)",
              boxShadow: "inset 0 0 40px rgba(0,0,0,0.45)",
            }}
          />
        </div>
      </Html>

      {/* Power light on the lower bezel. */}
      <mesh position={[SCREEN.width / 2 - 0.02, -SCREEN.height / 2 - BEZEL / 2, 0.0005]}>
        <circleGeometry args={[0.0022, 12]} />
        <meshBasicMaterial color={on ? INK.accent : "#2a2d2c"} />
      </mesh>

      {/* Neck and foot. */}
      <mesh
        position={[0, -SCREEN.height / 2 - BEZEL - standHeight / 2 + 0.04, -0.05]}
        castShadow
      >
        <boxGeometry args={[0.05, standHeight + 0.08, 0.016]} />
        <meshStandardMaterial color={INK.metal} roughness={0.32} metalness={0.9} />
      </mesh>
      <RoundedBox
        args={[0.26, 0.012, 0.18]}
        radius={0.005}
        smoothness={2}
        position={[0, -SCREEN.height / 2 - BEZEL - standHeight + 0.006, -0.03]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={INK.metal} roughness={0.32} metalness={0.9} />
      </RoundedBox>
    </group>
  );
}
