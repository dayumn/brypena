"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";

const DAYLIGHT_BG = new THREE.Color("#E8E4DC");
const DARKROOM_BG = new THREE.Color("#131211");

export function StudioLighting({ theme }: { theme: StudioTheme }) {
  const isDark = theme === "darkroom";

  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const spotLightRef = useRef<THREE.SpotLight>(null);
  const wallBounceRef = useRef<THREE.PointLight>(null);
  const spotTarget = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(0.0, 0.04, -0.06);
    return obj;
  }, []);

  const currentBg = useRef(new THREE.Color(isDark ? "#131211" : "#E8E4DC"));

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

    if (dirLightRef.current) {
      dirLightRef.current.intensity = THREE.MathUtils.lerp(
        dirLightRef.current.intensity,
        isDark ? 0.18 : 1.38,
        step
      );
    }

    if (hemiLightRef.current) {
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(
        hemiLightRef.current.intensity,
        isDark ? 0.28 : 0.5,
        step
      );
    }

    if (spotLightRef.current) {
      spotLightRef.current.intensity = THREE.MathUtils.lerp(
        spotLightRef.current.intensity,
        isDark ? 3.15 : 0.0,
        step
      );
    }

    if (wallBounceRef.current) {
      wallBounceRef.current.intensity = THREE.MathUtils.lerp(
        wallBounceRef.current.intensity,
        isDark ? 0.68 : 0.0,
        step
      );
    }
  });

  return (
    <>
      <color attach="background" args={[isDark ? "#131211" : "#E8E4DC"]} />
      <fog attach="fog" args={[isDark ? "#131211" : "#E8E4DC", 4.5, 11]} />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={isDark ? 0.22 : 1.15}
          color={isDark ? "#4A433D" : "#FAF7F2"}
          scale={[4, 3, 1]}
          position={[-3.2, 2.4, 2.4]}
          target={[0, 0.3, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isDark ? 0.2 : 0.62}
          color={isDark ? "#2F2A24" : "#F5F3EE"}
          scale={[6, 6, 1]}
          position={[0, 4, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isDark ? 0.14 : 0.28}
          color="#D8CFC2"
          scale={[4, 3, 1]}
          position={[2.8, 0.4, 1.8]}
          target={[0, 0.2, 0]}
        />
      </Environment>

      <hemisphereLight
        ref={hemiLightRef}
        args={[isDark ? "#46413C" : "#FAF8F4", isDark ? "#181512" : "#C2B6A6", isDark ? 0.28 : 0.5]}
      />

      {/* Primary subtle-warm architectural daylight window key */}
      <directionalLight
        ref={dirLightRef}
        position={[-2.6, 3.6, 2.4]}
        color={isDark ? "#687285" : "#FAF6F0"}
        intensity={isDark ? 0.18 : 1.38}
        castShadow={!isDark}
        shadow-mapSize={[2048, 2048]}
        shadow-radius={4}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-near={0.5}
        shadow-camera-far={10}
        shadow-camera-left={-1.6}
        shadow-camera-right={1.6}
        shadow-camera-top={1.8}
        shadow-camera-bottom={-1.2}
      />

      {/* Sculpted soft warm-cream overhead pool in Lit / Darkroom mode */}
      <primitive object={spotTarget} />
      <spotLight
        ref={spotLightRef}
        position={[0.0, 1.42, 0.26]}
        color="#FFE6C4"
        intensity={isDark ? 3.15 : 0.0}
        distance={6.5}
        angle={0.88}
        penumbra={0.96}
        decay={1.45}
        castShadow={isDark}
        shadow-mapSize={[2048, 2048]}
        shadow-radius={4}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      {/* Gentle wall-grazing fill catching bottom lip of engraved "BRYANT PEÑA" */}
      <pointLight
        ref={wallBounceRef}
        position={[0.0, 1.04, 0.28]}
        color="#F6E2C4"
        intensity={isDark ? 0.68 : 0.0}
        distance={3.4}
        decay={1.55}
      />

      {/* Grounded contact shadows beneath all desk objects */}
      <ContactShadows
        key={theme}
        position={[0, 0.001, 0]}
        opacity={isDark ? 0.52 : 0.34}
        scale={2.4}
        blur={2.1}
        far={0.75}
        resolution={512}
        frames={1}
        color={isDark ? "#080604" : "#2B2014"}
      />
    </>
  );
}
