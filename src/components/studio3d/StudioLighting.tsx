"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import { type GraphicsTier, TIER_BUDGETS } from "@/lib/device-tier";

const DAYLIGHT_BG = new THREE.Color("#EDE4D4");
const DARKROOM_BG = new THREE.Color("#12100E");

/**
 * Morning sun rakes in from the rear-wall window (upper-left of frame) and
 * falls across the desk toward camera-right. Keeping the vector in one place
 * keeps the light, its shadows, and the volumetric shafts aligned.
 */
export const WINDOW_SUN_DIRECTION = new THREE.Vector3(0.75, -0.55, 0.51).normalize();
export const WINDOW_SUN_ORIGIN: [number, number, number] = [-0.78, 0.4, -0.43];

export function StudioLighting({
  theme,
  tier = "desktop",
}: {
  theme: StudioTheme;
  tier?: GraphicsTier;
}) {
  const isDark = theme === "darkroom";
  const budget = TIER_BUDGETS[tier];

  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const spotLightRef = useRef<THREE.SpotLight>(null);
  const wallBounceRef = useRef<THREE.PointLight>(null);
  const topWallLightRef = useRef<THREE.PointLight>(null);
  const spotTarget = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(0.0, 0.04, -0.06);
    return obj;
  }, []);

  const currentBg = useRef(new THREE.Color(isDark ? "#12100E" : "#EDE4D4"));

  useEffect(() => {
    if (spotLightRef.current) {
      spotLightRef.current.target = spotTarget;
    }
  }, [spotTarget]);

  useFrame((state, delta) => {
    const step = 1 - Math.exp(-delta * 5.2);

    const targetBg = isDark ? DARKROOM_BG : DAYLIGHT_BG;
    currentBg.current.lerp(targetBg, step);
    if (state.scene.background instanceof THREE.Color) {
      state.scene.background.copy(currentBg.current);
    }

    if (sunLightRef.current) {
      sunLightRef.current.intensity = THREE.MathUtils.lerp(
        sunLightRef.current.intensity,
        isDark ? 0.0 : 2.35,
        step
      );
    }

    if (fillLightRef.current) {
      fillLightRef.current.intensity = THREE.MathUtils.lerp(
        fillLightRef.current.intensity,
        isDark ? 0.05 : 0.34,
        step
      );
    }

    if (hemiLightRef.current) {
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(
        hemiLightRef.current.intensity,
        isDark ? 0.075 : 0.3,
        step
      );
    }

    if (spotLightRef.current) {
      spotLightRef.current.intensity = THREE.MathUtils.lerp(
        spotLightRef.current.intensity,
        isDark ? 1.05 : 0.0,
        step
      );
    }

    if (wallBounceRef.current) {
      wallBounceRef.current.intensity = THREE.MathUtils.lerp(
        wallBounceRef.current.intensity,
        isDark ? 0.26 : 0.0,
        step
      );
    }

    if (topWallLightRef.current) {
      topWallLightRef.current.intensity = THREE.MathUtils.lerp(
        topWallLightRef.current.intensity,
        isDark ? 1.05 : 0.0,
        step
      );
    }
  });

  return (
    <>
      <color attach="background" args={[isDark ? "#12100E" : "#EDE4D4"]} />
      <fog attach="fog" args={[isDark ? "#12100E" : "#EDE4D4", 5.2, 12]} />

      <Environment key={`env-${theme}-${tier}`} resolution={budget.envRes} frames={1}>
        <Lightformer
          form="rect"
          intensity={isDark ? 0.05 : 0.7}
          color={isDark ? "#2A2520" : "#FFF4E2"}
          scale={[4, 3, 1]}
          position={[-3.2, 2.4, 2.4]}
          target={[0, 0.3, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isDark ? 0.035 : 0.4}
          color={isDark ? "#1D1915" : "#E8EEF5"}
          scale={[6, 6, 1]}
          position={[0, 4, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isDark ? 0.03 : 0.18}
          color="#D8CFC2"
          scale={[4, 3, 1]}
          position={[2.8, 0.4, 1.8]}
          target={[0, 0.2, 0]}
        />
      </Environment>

      <hemisphereLight
        ref={hemiLightRef}
        args={[
          isDark ? "#26344A" : "#E8EEF0",
          isDark ? "#0D0A07" : "#A9855E",
          isDark ? 0.075 : 0.3,
        ]}
      />

      {/* Morning sun through the rear-wall window. The wall does not cast, so
          this reads as direct window light raking across the desktop. */}
      <directionalLight
        ref={sunLightRef}
        position={[-1.55, 1.15, -1.05]}
        color="#FFD6A0"
        intensity={isDark ? 0.0 : 2.35}
        castShadow={!isDark}
        shadow-mapSize={[budget.shadowMapSize, budget.shadowMapSize]}
        shadow-radius={2.5}
        shadow-bias={-0.0002}
        shadow-normalBias={0.008}
        shadow-camera-near={0.5}
        shadow-camera-far={9}
        shadow-camera-left={-1.5}
        shadow-camera-right={1.5}
        shadow-camera-top={1.6}
        shadow-camera-bottom={-1.2}
      />

      {/* Low, cool camera-side fill so the sunless faces keep their detail. */}
      <directionalLight
        ref={fillLightRef}
        position={[0.35, 0.9, 1.7]}
        color="#EFE4D2"
        intensity={isDark ? 0.05 : 0.34}
        castShadow={false}
      />

      {/* Faint amber pool from the (off-frame) hanging lamp at night. */}
      <primitive object={spotTarget} />
      <spotLight
        ref={spotLightRef}
        position={[0.0, 1.32, 0.2]}
        color="#FFC98A"
        intensity={isDark ? 1.05 : 0.0}
        distance={5.2}
        angle={0.92}
        penumbra={1}
        decay={1.35}
        castShadow={isDark}
        shadow-mapSize={[budget.shadowMapSize, budget.shadowMapSize]}
        shadow-radius={4}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      {/* Warm wall grazing under the lamp so the night still has depth. */}
      <pointLight
        ref={wallBounceRef}
        position={[0.0, 1.0, 0.26]}
        color="#E8B87A"
        intensity={isDark ? 0.26 : 0.0}
        distance={3.2}
        decay={1.55}
      />

      {/* Dedicated warm gallery light washing the upper BRYANT PEÑA engraving in darkroom mode */}
      <pointLight
        ref={topWallLightRef}
        position={[0.0, 0.96, -0.12]}
        color="#FFD8A8"
        intensity={isDark ? 1.05 : 0.0}
        distance={2.5}
        decay={1.35}
      />

      {/* Grounded contact shadows beneath all desk objects */}
      <ContactShadows
        key={`contact-${theme}-${tier}`}
        position={[0, 0.001, 0]}
        opacity={isDark ? 0.46 : 0.27}
        scale={2.4}
        blur={2.1}
        far={0.75}
        resolution={budget.contactRes}
        frames={1}
        color={isDark ? "#060403" : "#6B4B2E"}
      />
    </>
  );
}
