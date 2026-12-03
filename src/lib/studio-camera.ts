export type StudioViewId =
  | "studio"
  | "work"
  | "wall"
  | "desk-left"
  | "desk-right"
  | "story";

export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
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
    position: [0.0, 0.33, 0.24],
    target: [0.0, 0.33, -0.26],
    fov: 38,
  },
  studio: {
    position: [0.0, 0.48, 1.72],
    target: [0.0, 0.38, -0.1],
    fov: 40,
  },
  work: {
    position: [0.0, 0.33, 0.3],
    target: [0.0, 0.33, -0.26],
    fov: 38,
  },
  wall: {
    position: [0.14, 0.88, 0.96],
    target: [0.14, 0.86, -0.46],
    fov: 38,
  },
  "desk-left": {
    position: [-0.6, 0.54, 0.52],
    target: [-0.62, 0.02, 0.05],
    fov: 36,
  },
  "desk-right": {
    position: [0.64, 0.5, 0.58],
    target: [0.64, 0.05, 0.0],
    fov: 36,
  },
  story: {
    position: [0.0, 0.36, 0.78],
    target: [0.0, 0.33, -0.26],
    fov: 38,
  },
};

export const STUDIO_VIEW_SEQUENCE: StudioViewId[] = [
  "studio",
  "work",
  "wall",
  "desk-left",
  "desk-right",
  "story",
];
