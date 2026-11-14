"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import type { Phase } from "@/lib/entrance";
import { POSES, type Pose } from "@/lib/scene";

/** Seconds the camera takes to reach each phase's pose. */
const DURATION: Record<Phase, number> = {
  boot: 0,
  intro: 3.4,
  desk: 1.5,
  screen: 1.9,
};

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

type CameraRigProps = {
  phase: Phase;
  /** Pose in front of the monitor; depends on the window size. */
  seat: Pose;
  onIntroDone: () => void;
  /** True once the camera has come to rest in front of the screen. */
  onSettled: (settled: boolean) => void;
};

/**
 * Moves the camera between the poses in lib/scene.ts. Each phase change starts
 * one eased move from wherever the camera currently is, so interrupting a move
 * (clicking during the intro) never jumps.
 *
 * Mounted before everything else in the scene: its frame callback has to run
 * before the monitor's, or the site frame trails the camera by one frame.
 */
export function CameraRig({
  phase,
  seat,
  onIntroDone,
  onSettled,
}: CameraRigProps) {
  const camera = useThree((state) => state.camera);
  const look = useRef(new Vector3(...POSES.wide.target));
  const move = useRef({
    fromPosition: new Vector3(),
    fromLook: new Vector3(),
    toPosition: new Vector3(),
    toLook: new Vector3(),
    elapsed: 0,
    duration: 0,
    done: true,
  });

  useEffect(() => {
    const goal: Pose =
      phase === "screen" ? seat : phase === "boot" ? POSES.wide : POSES.desk;
    const m = move.current;
    m.fromPosition.copy(camera.position);
    m.fromLook.copy(look.current);
    m.toPosition.set(...goal.position);
    m.toLook.set(...goal.target);
    m.elapsed = 0;
    m.duration = DURATION[phase];
    m.done = false;
    onSettled(false);
  }, [phase, seat, camera, onSettled]);

  useFrame((state, delta) => {
    const m = move.current;
    // A background tab can hand back a huge delta; don't let it skip the move.
    const dt = Math.min(delta, 0.05);

    if (!m.done) {
      m.elapsed += dt;
      const k = m.duration > 0 ? Math.min(m.elapsed / m.duration, 1) : 1;
      const eased = easeInOut(k);
      camera.position.lerpVectors(m.fromPosition, m.toPosition, eased);
      look.current.lerpVectors(m.fromLook, m.toLook, eased);
      if (k >= 1) {
        m.done = true;
        if (phase === "intro") onIntroDone();
        if (phase === "screen") onSettled(true);
      }
    } else if (phase === "desk") {
      // Resting: lean a few centimetres toward the pointer.
      const [x, y] = POSES.desk.position;
      const follow = 1 - Math.exp(-3 * dt);
      camera.position.x +=
        (x + state.pointer.x * 0.14 - camera.position.x) * follow;
      camera.position.y +=
        (y + state.pointer.y * 0.07 - camera.position.y) * follow;
    }

    camera.lookAt(look.current);
  });

  return null;
}
