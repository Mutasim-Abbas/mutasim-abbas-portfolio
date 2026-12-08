/**
 * Scene layout, in metres. Origin is the floor under the centre of the desk;
 * +x is to the right, +y is up, +z is toward the chair.
 */

/** Measured from public/models/desk.glb, which is centred on the origin. */
export const DESK = {
  width: 2,
  depth: 0.947,
  /** Height of the top surface above the floor. */
  height: 0.7875,
} as const;

/** The visible panel of the monitor: 16:10, roughly a 27-inch display. */
export const SCREEN = {
  width: 0.6,
  height: 0.375,
  /** Centre of the panel. */
  y: DESK.height + 0.31,
  z: -0.2,
} as const;

/** The wall sits just behind the back edge of the desk. */
export const WALL_Z = -0.62;

export const CAMERA_FOV = 35;

export type Pose = {
  position: [number, number, number];
  target: [number, number, number];
};

export const POSES = {
  /** Where the camera waits during boot, and where the intro starts. */
  wide: { position: [4.2, 3.0, 7.0], target: [-0.2, 0.7, 0.15] },
  /** Resting three-quarter view. */
  desk: { position: [2.05, 1.95, 3.8], target: [-0.2, 0.68, 0.15] },
} as const satisfies Record<string, Pose>;

/** Share of the viewport height the screen fills once seated (§13.1). */
export const SCREEN_FILL = 0.84;
/** ...and of its width, on windows too narrow for the height rule. */
const SCREEN_FILL_WIDTH = 0.94;

/**
 * The smallest resolution the desktop is laid out at. Below it the apps do not
 * fit their windows, so on small viewports the frame is laid out at this size
 * and scaled down onto the glass, the way a real monitor shrinks a desktop.
 */
const MIN_LAYOUT = { width: 1152, height: 720 } as const;

/**
 * CSS pixel size the site frame covers on the visitor's screen once seated.
 */
export function screenPixels(viewportWidth: number, viewportHeight: number) {
  const aspect = SCREEN.width / SCREEN.height;
  let height = viewportHeight * SCREEN_FILL;
  let width = height * aspect;
  const maxWidth = viewportWidth * SCREEN_FILL_WIDTH;
  if (width > maxWidth) {
    width = maxWidth;
    height = width / aspect;
  }
  return { width: Math.round(width), height: Math.round(height) };
}

/**
 * CSS pixel size the site frame is laid out at. On large viewports it equals
 * screenPixels(), so one frame pixel is one screen pixel; on small ones it is
 * held at MIN_LAYOUT and the frame is scaled down to fit the panel.
 */
export function layoutPixels(shown: { width: number; height: number }) {
  if (shown.height >= MIN_LAYOUT.height) return shown;
  return { ...MIN_LAYOUT };
}

/**
 * Camera distance from the panel at which a frame `pixelHeight` tall covers
 * exactly `pixelHeight` CSS pixels of a `viewportHeight`-tall window.
 */
export function seatedDistance(pixelHeight: number, viewportHeight: number) {
  const fill = pixelHeight / viewportHeight;
  const halfFov = (CAMERA_FOV * Math.PI) / 360;
  return SCREEN.height / 2 / Math.tan(halfFov) / fill;
}

/** The seated pose. Raised a touch so the screen clears the top bar. */
export function seatedPose(pixelHeight: number, viewportHeight: number): Pose {
  const lift = 0.006;
  const distance = seatedDistance(pixelHeight, viewportHeight);
  return {
    position: [0, SCREEN.y + lift, SCREEN.z + distance],
    target: [0, SCREEN.y + lift, SCREEN.z],
  };
}
