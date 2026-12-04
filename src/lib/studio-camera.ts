export type StudioViewId =
  | "studio"
  | "work"
  | "wall"
  | "desk-left"
  | "desk-right"
  | "story";

export type TimelineSegmentId =
  | "studio"
  | "zoom-in"
  | "work"
  | "zoom-out-wall"
  | "wall"
  | "desk-left"
  | "desk-right"
  | "story";

export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export interface StudioTimelineState {
  segment: TimelineSegmentId;
  progress: number;
  activeView: StudioViewId;
}

/**
 * Shared metric coordinate constants (1 unit = 1 meter).
 * Y = 0 is the top surface of the desk.
 * X = 0 is the horizontal center of the desk.
 * Z = -0.46 is the front face of the rear plaster wall.
 */
export const DESK_BOUNDS = {
  width: 1.9,
  depth: 0.84,
  thickness: 0.045,
  wallZ: -0.46,
  legFloorY: -0.74,
} as const;

export const STUDIO_CAMERA_PRESETS: Record<StudioViewId | "bootStart", CameraPreset> = {
  bootStart: {
    position: [0.0, 0.33, 0.285],
    target: [0.0, 0.33, -0.26],
    fov: 38,
  },
  studio: {
    position: [0.0, 0.44, 1.42],
    target: [0.0, 0.3, -0.2],
    fov: 39,
  },
  work: {
    position: [0.0, 0.33, 0.285],
    target: [0.0, 0.33, -0.26],
    fov: 38,
  },
  wall: {
    position: [0.22, 0.43, 0.66],
    target: [0.28, 0.38, -0.45],
    fov: 40,
  },
  "desk-left": {
    position: [-0.54, 0.42, 0.58],
    target: [-0.62, 0.06, -0.02],
    fov: 39,
  },
  "desk-right": {
    position: [0.58, 0.43, 0.64],
    target: [0.6, 0.06, -0.03],
    fov: 40,
  },
  story: {
    position: [0.0, 0.35, 0.72],
    target: [0.0, 0.33, -0.26],
    fov: 38,
  },
};

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec3(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [lerpNum(a[0], b[0], t), lerpNum(a[1], b[1], t), lerpNum(a[2], b[2], t)];
}

function interpolatePresets(a: CameraPreset, b: CameraPreset, rawT: number): CameraPreset {
  const t = smoothstep01(rawT);
  return {
    position: lerpVec3(a.position, b.position, t),
    target: lerpVec3(a.target, b.target, t),
    fov: lerpNum(a.fov, b.fov, t),
  };
}

/**
 * Evaluates the exact 3D camera [position, target, fov] for any point along
 * the continuous Studio -> Monitor -> Work -> Wall -> Desk -> Story timeline.
 */
export function evaluateStudioCamera(timeline: StudioTimelineState): CameraPreset {
  const { segment, progress } = timeline;
  const p = Math.max(0, Math.min(1, progress));

  switch (segment) {
    case "studio":
      return STUDIO_CAMERA_PRESETS.studio;
    case "zoom-in":
      return interpolatePresets(STUDIO_CAMERA_PRESETS.studio, STUDIO_CAMERA_PRESETS.work, p);
    case "work":
      return STUDIO_CAMERA_PRESETS.work;
    case "zoom-out-wall":
      return interpolatePresets(STUDIO_CAMERA_PRESETS.work, STUDIO_CAMERA_PRESETS.wall, p);
    case "wall":
      return STUDIO_CAMERA_PRESETS.wall;
    case "desk-left":
      return interpolatePresets(STUDIO_CAMERA_PRESETS.wall, STUDIO_CAMERA_PRESETS["desk-left"], p);
    case "desk-right":
      return interpolatePresets(
        STUDIO_CAMERA_PRESETS["desk-left"],
        STUDIO_CAMERA_PRESETS["desk-right"],
        p
      );
    case "story":
      return interpolatePresets(
        STUDIO_CAMERA_PRESETS["desk-right"],
        STUDIO_CAMERA_PRESETS.story,
        p
      );
  }
}
