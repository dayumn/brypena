"use client";

import { type MutableRefObject, useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  evaluateStudioCamera,
  STORY_TIMELINE,
  STUDIO_CAMERA_PRESETS,
  type StudioViewId,
} from "@/lib/studio-camera";
import { isCoarseTouchDevice } from "@/lib/device-tier";

interface TourCameraPose {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function interpolateTourPreset(
  a: TourCameraPose,
  b: TourCameraPose,
  rawT: number
): TourCameraPose {
  const t = smoothstep01(rawT);
  return {
    position: [
      a.position[0] + (b.position[0] - a.position[0]) * t,
      a.position[1] + (b.position[1] - a.position[1]) * t,
      a.position[2] + (b.position[2] - a.position[2]) * t,
    ],
    target: [
      a.target[0] + (b.target[0] - a.target[0]) * t,
      a.target[1] + (b.target[1] - a.target[1]) * t,
      a.target[2] + (b.target[2] - a.target[2]) * t,
    ],
    fov: a.fov + (b.fov - a.fov) * t,
  };
}

const STORY_CAMERA_POSES: Record<
  "corkboardClose" | "corkUxlb" | "corkYses" | "corkOutreach" | "deskPoetry",
  TourCameraPose
> = {
  corkboardClose: {
    position: [0.77, 0.37, 0.2],
    target: [0.77, 0.37, -0.45],
    fov: 35,
  },
  // Camera is offset right of each strip so the picked card sits inside the
  // spotlight hole (25.5%..50.5%), leaving the right half free for prose.
  corkUxlb: {
    position: [0.66, 0.395, 0.14],
    target: [0.66, 0.395, -0.45],
    fov: 33,
  },
  corkYses: {
    position: [0.797, 0.358, 0.14],
    target: [0.797, 0.358, -0.45],
    fov: 33,
  },
  corkOutreach: {
    position: [0.935, 0.386, 0.14],
    target: [0.935, 0.386, -0.45],
    fov: 33,
  },
  deskPoetry: {
    position: [0.56, 0.33, 0.45],
    target: [0.55, 0.01, 0.16],
    fov: 35,
  },
};

function evaluateContinuousTour(progress: number): TourCameraPose {
  const p = Math.max(0, Math.min(1, progress));
  const T = STORY_TIMELINE;
  const P = STORY_CAMERA_POSES;
  // Pull out of monitor into wide studio
  if (p < T.intro[0]) {
    return interpolateTourPreset(STUDIO_CAMERA_PRESETS.work, STUDIO_CAMERA_PRESETS.studio, p / T.intro[0]);
  }
  // Deep zoom into the corkboard, settling on the UXLB strip
  if (p < T.uxlb[0] + 0.03) {
    return interpolateTourPreset(
      STUDIO_CAMERA_PRESETS.studio,
      P.corkUxlb,
      (p - T.intro[0]) / (T.uxlb[0] + 0.03 - T.intro[0])
    );
  }
  if (p < T.uxlb[1] - 0.03) return P.corkUxlb;
  // Pan right to YSES
  if (p < T.yses[0] + 0.03) {
    return interpolateTourPreset(P.corkUxlb, P.corkYses, (p - (T.uxlb[1] - 0.03)) / 0.06);
  }
  if (p < T.yses[1] - 0.03) return P.corkYses;
  // Pan right to Los Baños
  if (p < T.outreach[0] + 0.03) {
    return interpolateTourPreset(P.corkYses, P.corkOutreach, (p - (T.yses[1] - 0.03)) / 0.06);
  }
  if (p < T.outreach[1] - 0.03) return P.corkOutreach;
  // Sweep down to desk poetry spotlight (skips resume & cassette)
  if (p < T.poetry[0]) {
    return interpolateTourPreset(
      P.corkOutreach,
      P.deskPoetry,
      (p - (T.outreach[1] - 0.03)) / (T.poetry[0] - (T.outreach[1] - 0.03))
    );
  }
  if (p < T.poetry[1]) return P.deskPoetry;
  // Zoom comfortably into monitor finale so "Want to leave a word?" is sharp and legible
  return interpolateTourPreset(
    P.deskPoetry,
    STUDIO_CAMERA_PRESETS.finale,
    (p - T.poetry[1]) / (1 - T.poetry[1])
  );
}

export function StudioCameraController({
  mode,
  activeView,
  zoomProgressRef,
  exitProgressRef,
  enteringScreen,
  startFromScreen,
}: {
  mode: "flow" | "beyond";
  activeView: StudioViewId;
  zoomProgressRef?: MutableRefObject<number>;
  exitProgressRef?: MutableRefObject<number>;
  enteringScreen: boolean;
  startFromScreen: boolean;
}) {
  const getThree = useThree((s) => s.get);

  const currentLookAt = useRef(new THREE.Vector3(...STUDIO_CAMERA_PRESETS.studio.target));
  const desiredPos = useRef(new THREE.Vector3(...STUDIO_CAMERA_PRESETS.studio.position));
  const desiredTarget = useRef(new THREE.Vector3(...STUDIO_CAMERA_PRESETS.studio.target));
  const pointerOffset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const cam = getThree().camera;
    const init = startFromScreen
      ? STUDIO_CAMERA_PRESETS.bootStart
      : STUDIO_CAMERA_PRESETS[activeView];

    cam.position.set(...init.position);
    currentLookAt.current.set(...init.target);
    cam.lookAt(currentLookAt.current);
    if (cam instanceof THREE.PerspectiveCamera) {
      cam.fov = init.fov;
      cam.updateProjectionMatrix();
    }
    // Mount pose initialization
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getThree]);

  useEffect(() => {
    if (isCoarseTouchDevice()) return;
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerOffset.current = { x: nx * 0.024, y: -ny * 0.014 };
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useFrame((state, delta) => {
    const cam = state.camera;
    const zp = zoomProgressRef?.current ?? 0;
    const ep = exitProgressRef?.current ?? 0;

    const basePreset = enteringScreen
      ? STUDIO_CAMERA_PRESETS.work
      : mode === "flow"
        ? ep > 0.001
          ? evaluateContinuousTour(ep)
          : evaluateStudioCamera({
              segment: zp > 0.005 ? "zoom-in" : "studio",
              progress: zp,
              activeView: zp > 0.85 ? "work" : "studio",
            })
        : STUDIO_CAMERA_PRESETS[activeView];

    const aspect = state.size.width / Math.max(1, state.size.height);
    let targetPos = basePreset.position;
    let targetLook = basePreset.target;
    let targetFov = basePreset.fov;

    if (aspect < 0.9 && !enteringScreen) {
      const T = STORY_TIMELINE;
      const isCorkBeat = mode === "flow" && ep >= T.uxlb[0] && ep <= T.outreach[1];
      const isPoetryBeat = mode === "flow" && ep >= T.poetry[0] && ep <= T.poetry[1];
      const isFinaleBeat = mode === "flow" && ep > T.poetry[1];

      if (isCorkBeat) {
        // Pull back enough on portrait mobile so all 4 frames + bottom label remain visible
        const cx = basePreset.position[0] - 0.068;
        targetPos = [cx, basePreset.position[1] - 0.01, 0.42];
        targetLook = [cx, basePreset.target[1] - 0.095, basePreset.target[2]];
        targetFov = 44;
      } else if (isPoetryBeat) {
        // Center fanned poetry sheets + pen cleanly in the upper portrait spotlight window
        targetPos = [0.47, 0.36, 0.5];
        targetLook = [0.47, -0.05, 0.16];
        targetFov = 41;
      } else if (isFinaleBeat) {
        // Zoom close enough into monitor finale on portrait mobile with clean bezel margins
        const ft = smoothstep01((ep - T.poetry[1]) / (1 - T.poetry[1]));
        targetPos = [
          basePreset.position[0],
          basePreset.position[1],
          THREE.MathUtils.lerp(0.6, 1.0, ft),
        ];
        targetLook = basePreset.target;
        targetFov = THREE.MathUtils.lerp(basePreset.fov, 43, ft);
      } else {
        // Wide portrait studio: widen FOV & pull Z proportionally when fully pulled back
        const wideFactor = ep > 0.001 ? 1 : 1 - zp;
        const portraitDelta = Math.max(0, 0.9 - aspect);
        targetPos = [
          basePreset.position[0],
          basePreset.position[1],
          basePreset.position[2] + wideFactor * portraitDelta * 1.15,
        ];
        targetFov = Math.min(54, basePreset.fov + wideFactor * 16);
      }
    }

    const allowParallax =
      !isCoarseTouchDevice() &&
      ((mode === "flow" && (ep > 0.22 || zp < 0.06)) ||
        (mode === "beyond" && !enteringScreen && activeView === "studio"));

    desiredPos.current.set(
      targetPos[0] + (allowParallax ? pointerOffset.current.x : 0),
      targetPos[1] + (allowParallax ? pointerOffset.current.y : 0),
      targetPos[2]
    );
    desiredTarget.current.set(...targetLook);

    const dampLambda = mode === "flow" ? 9.5 : enteringScreen ? 6.8 : 4.2;
    const alpha = 1 - Math.exp(-dampLambda * Math.min(delta, 0.05));

    cam.position.lerp(desiredPos.current, alpha);
    currentLookAt.current.lerp(desiredTarget.current, alpha);
    cam.lookAt(currentLookAt.current);

    if (cam instanceof THREE.PerspectiveCamera && Math.abs(cam.fov - targetFov) > 0.04) {
      cam.fov = THREE.MathUtils.lerp(cam.fov, targetFov, alpha);
      cam.updateProjectionMatrix();
    }
  });

  return null;
}
