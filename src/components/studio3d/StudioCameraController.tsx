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
    position: [0.64, 0.37, 0.2],
    target: [0.64, 0.37, -0.45],
    fov: 35,
  },
  // Camera is offset right of each strip so the picked card sits inside the
  // spotlight hole (25.5%..50.5%), leaving the right half free for prose.
  corkUxlb: {
    position: [0.55, 0.395, 0.14],
    target: [0.55, 0.395, -0.45],
    fov: 33,
  },
  corkYses: {
    position: [0.695, 0.358, 0.14],
    target: [0.695, 0.358, -0.45],
    fov: 33,
  },
  corkOutreach: {
    position: [0.845, 0.386, 0.14],
    target: [0.845, 0.386, -0.45],
    fov: 33,
  },
  deskPoetry: {
    position: [0.47, 0.33, 0.48],
    target: [0.46, 0.01, 0.14],
    fov: 36,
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
  // Sweep down to desk poetry (skips resume)
  if (p < T.poetryIntro[0]) {
    return interpolateTourPreset(
      P.corkOutreach,
      P.deskPoetry,
      (p - (T.outreach[1] - 0.03)) / (T.poetryIntro[0] - (T.outreach[1] - 0.03))
    );
  }
  if (p < T.poetry[1]) return P.deskPoetry;
  // Pull back to wide studio
  return interpolateTourPreset(P.deskPoetry, STUDIO_CAMERA_PRESETS.studio, (p - T.poetry[1]) / (1 - T.poetry[1]));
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
    const onPointerMove = (e: PointerEvent) => {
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

    const targetPreset = enteringScreen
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

    const allowParallax =
      (mode === "flow" && (ep > 0.22 || zp < 0.06)) ||
      (mode === "beyond" && !enteringScreen && activeView === "studio");

    desiredPos.current.set(
      targetPreset.position[0] + (allowParallax ? pointerOffset.current.x : 0),
      targetPreset.position[1] + (allowParallax ? pointerOffset.current.y : 0),
      targetPreset.position[2]
    );
    desiredTarget.current.set(...targetPreset.target);

    const dampLambda = mode === "flow" ? 9.5 : enteringScreen ? 6.8 : 4.2;
    const alpha = 1 - Math.exp(-dampLambda * Math.min(delta, 0.05));

    cam.position.lerp(desiredPos.current, alpha);
    currentLookAt.current.lerp(desiredTarget.current, alpha);
    cam.lookAt(currentLookAt.current);

    if (cam instanceof THREE.PerspectiveCamera && Math.abs(cam.fov - targetPreset.fov) > 0.04) {
      cam.fov = THREE.MathUtils.lerp(cam.fov, targetPreset.fov, alpha);
      cam.updateProjectionMatrix();
    }
  });

  return null;
}
