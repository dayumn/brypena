"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { STUDIO_CAMERA_PRESETS, type StudioViewId } from "@/lib/studio-camera";

const BOOT_KEY = "bry_studio_booted";

function shouldPlayBootIntro(): boolean {
  if (typeof window === "undefined") return false;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const alreadyBooted = sessionStorage.getItem(BOOT_KEY) === "1";
  const hasHash = window.location.hash.startsWith("#act-");
  return !reduced && !alreadyBooted && !hasHash;
}

export function StudioCameraController({ activeView }: { activeView: StudioViewId }) {
  const getThree = useThree((s) => s.get);

  const currentLookAt = useRef(new THREE.Vector3(...STUDIO_CAMERA_PRESETS.studio.target));
  const desiredPos = useRef(new THREE.Vector3(...STUDIO_CAMERA_PRESETS.studio.position));
  const desiredTarget = useRef(new THREE.Vector3(...STUDIO_CAMERA_PRESETS.studio.target));
  const pointerOffset = useRef({ x: 0, y: 0 });
  const bootingRef = useRef(false);

  // Initialize first-visit zoom-out from monitor screen -> full desk view
  useEffect(() => {
    const cam = getThree().camera;
    if (activeView !== "studio") {
      sessionStorage.setItem(BOOT_KEY, "1");
      return;
    }

    if (!shouldPlayBootIntro()) {
      cam.position.set(...STUDIO_CAMERA_PRESETS.studio.position);
      currentLookAt.current.set(...STUDIO_CAMERA_PRESETS.studio.target);
      cam.lookAt(currentLookAt.current);
      return;
    }

    bootingRef.current = true;
    cam.position.set(...STUDIO_CAMERA_PRESETS.bootStart.position);
    currentLookAt.current.set(...STUDIO_CAMERA_PRESETS.bootStart.target);
    cam.lookAt(currentLookAt.current);

    const endBoot = () => {
      bootingRef.current = false;
      sessionStorage.setItem(BOOT_KEY, "1");
    };

    const timer = window.setTimeout(endBoot, 220);
    window.addEventListener("pointerdown", endBoot, { once: true });
    window.addEventListener("keydown", endBoot, { once: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", endBoot);
      window.removeEventListener("keydown", endBoot);
    };
    // Only on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Gentle mouse parallax inside the studio establishing view
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerOffset.current = { x: nx * 0.036, y: -ny * 0.018 };
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useFrame((state, delta) => {
    const cam = state.camera;
    const preset = STUDIO_CAMERA_PRESETS[activeView];
    const allowParallax = activeView === "studio" && !bootingRef.current;

    desiredPos.current.set(
      preset.position[0] + (allowParallax ? pointerOffset.current.x : 0),
      preset.position[1] + (allowParallax ? pointerOffset.current.y : 0),
      preset.position[2]
    );
    desiredTarget.current.set(...preset.target);

    const dampLambda = bootingRef.current ? 3.0 : activeView === "work" ? 6.5 : 4.4;
    const alpha = 1 - Math.exp(-dampLambda * Math.min(delta, 0.05));

    cam.position.lerp(desiredPos.current, alpha);
    currentLookAt.current.lerp(desiredTarget.current, alpha);
    cam.lookAt(currentLookAt.current);

    if (cam instanceof THREE.PerspectiveCamera && preset.fov && Math.abs(cam.fov - preset.fov) > 0.05) {
      cam.fov = THREE.MathUtils.lerp(cam.fov, preset.fov, alpha);
      cam.updateProjectionMatrix();
    }
  });

  return null;
}
