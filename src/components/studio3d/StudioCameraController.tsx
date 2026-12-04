"use client";

import { type MutableRefObject, useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  evaluateStudioCamera,
  STUDIO_CAMERA_PRESETS,
  type StudioViewId,
} from "@/lib/studio-camera";

export function StudioCameraController({
  mode,
  activeView,
  zoomProgressRef,
  enteringScreen,
  startFromScreen,
}: {
  mode: "flow" | "beyond";
  activeView: StudioViewId;
  zoomProgressRef?: MutableRefObject<number>;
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

    const targetPreset =
      mode === "flow"
        ? evaluateStudioCamera({
            segment: zp > 0.005 ? "zoom-in" : "studio",
            progress: zp,
            activeView: zp > 0.85 ? "work" : "studio",
          })
        : enteringScreen
          ? STUDIO_CAMERA_PRESETS.work
          : STUDIO_CAMERA_PRESETS[activeView];

    const allowParallax =
      (mode === "flow" && zp < 0.06) ||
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
