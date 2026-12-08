"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Dispatch } from "react";
import { ContactShadows } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Tier } from "@/lib/capability";
import type { BootStep, EntranceAction, Phase } from "@/lib/entrance";
import {
  CAMERA_FOV,
  POSES,
  layoutPixels,
  screenPixels,
  seatedPose,
} from "@/lib/scene";
import { Books } from "@/components/entrance/scene/Books";
import { CameraRig } from "@/components/entrance/scene/CameraRig";
import { Chair } from "@/components/entrance/scene/Chair";
import { Desk } from "@/components/entrance/scene/Desk";
import { Effects } from "@/components/entrance/scene/Effects";
import { Gloves } from "@/components/entrance/scene/Gloves";
import { Keyboard } from "@/components/entrance/scene/Keyboard";
import { Lamp } from "@/components/entrance/scene/Lamp";
import { Lights } from "@/components/entrance/scene/Lights";
import { Monitor } from "@/components/entrance/scene/Monitor";
import { INK } from "@/components/entrance/scene/palette";
import { Picture } from "@/components/entrance/scene/Picture";
import { Plant } from "@/components/entrance/scene/Plant";
import { Room } from "@/components/entrance/scene/Room";

/** Window size, and the site frame size that follows from it. */
function useViewport() {
  const [size, setSize] = useState(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));
  useEffect(() => {
    const onResize = () =>
      setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return size;
}

/** Reports the first frame the scene actually draws. */
function FirstFrame({ onFrame }: { onFrame: () => void }) {
  const fired = useRef(false);
  useFrame(() => {
    if (fired.current) return;
    fired.current = true;
    onFrame();
  });
  return null;
}

export type DeskCanvasProps = {
  phase: Phase;
  tier: Tier;
  mark: (step: BootStep) => void;
  dispatch: Dispatch<EntranceAction>;
  /** Passed through to the monitor, for the page on its screen. */
  listen: (target: Window) => () => void;
};

/**
 * The WebGL half of the entrance. Loaded lazily and only in the browser, so
 * none of three.js is in the bundle that paints the boot screen (§13.4).
 */
export default function DeskCanvas({
  phase,
  tier,
  mark,
  dispatch,
  listen,
}: DeskCanvasProps) {
  const viewport = useViewport();
  const pixels = useMemo(
    () => screenPixels(viewport.width, viewport.height),
    [viewport]
  );
  // The desktop is laid out at least at MIN_LAYOUT and scaled onto the glass.
  const layout = useMemo(() => layoutPixels(pixels), [pixels]);
  const seat = useMemo(
    () => seatedPose(pixels.height, viewport.height),
    [pixels, viewport]
  );

  // Once the camera rests in front of the screen nothing in the room moves, so
  // stop drawing and leave the frame budget to the site.
  const [settled, setSettled] = useState(false);
  const idle = phase === "screen" && settled;

  const onIntroDone = useCallback(() => dispatch("INTRO_DONE"), [dispatch]);
  const onEscape = useCallback(() => dispatch("STAND"), [dispatch]);
  const onSiteLoad = useCallback(() => mark("site"), [mark]);
  const onFirstFrame = useCallback(() => mark("scene"), [mark]);

  return (
    <div
      className="absolute inset-0 z-0"
      style={{ cursor: phase === "desk" || phase === "intro" ? "pointer" : "auto" }}
      onClick={() => dispatch("SIT")}
    >
      <Canvas
        aria-hidden
        shadows={tier === "high" ? "soft" : false}
        dpr={[1, tier === "high" ? 2 : 1.5]}
        frameloop={idle ? "demand" : "always"}
        camera={{
          fov: CAMERA_FOV,
          near: 0.05,
          far: 40,
          position: POSES.wide.position,
        }}
        onCreated={() => mark("graphics")}
      >
        <color attach="background" args={[INK.backdrop]} />
        <fog attach="fog" args={[INK.backdrop, 10, 26]} />

        <CameraRig
          phase={phase}
          seat={seat}
          onIntroDone={onIntroDone}
          onSettled={setSettled}
        />
        <Lights on={phase !== "boot"} castShadow={tier === "high"} />

        <Room />
        <Monitor
          phase={phase}
          pixels={layout}
          onSiteLoad={onSiteLoad}
          onEscape={onEscape}
          listen={listen}
        />
        <Keyboard />
        <Books />
        <Gloves />

        {/* The models suspend while they load; the boot screen's "scene" line
            waits for the first frame drawn with all of them in place. */}
        <Suspense fallback={null}>
          <Desk />
          <Lamp />
          <Plant />
          <Chair />
          <Picture />
          {/* Baked once: a soft pool of shade where things meet the floor. */}
          <ContactShadows
            position={[0, 0.003, 0]}
            scale={9}
            resolution={512}
            blur={2.4}
            opacity={0.42}
            far={1.3}
            frames={1}
          />
          <FirstFrame onFrame={onFirstFrame} />
        </Suspense>

        {tier === "high" && <Effects />}
      </Canvas>
    </div>
  );
}
