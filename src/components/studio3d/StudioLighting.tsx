"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";

const DAYLIGHT_BG = new THREE.Color("#EAE3D7");
const DARKROOM_BG = new THREE.Color("#11100F");

export function StudioLighting({ theme }: { theme: StudioTheme }) {
  const isDark = theme === "darkroom";

  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const spotLightRef = useRef<THREE.SpotLight>(null);
  const spotTarget = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(0.02, 0.0, -0.02);
    return obj;
  }, []);

  const currentBg = useRef(new THREE.Color(isDark ? "#11100F" : "#EAE3D7"));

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
        isDark ? 0.16 : 2.15,
        step
      );
    }

    if (hemiLightRef.current) {
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(
        hemiLightRef.current.intensity,
        isDark ? 0.24 : 0.7,
        step
      );
    }

    if (spotLightRef.current) {
      spotLightRef.current.intensity = THREE.MathUtils.lerp(
        spotLightRef.current.intensity,
        isDark ? 5.6 : 0.0,
        step
      );
    }
  });

  return (
    <>
      <color attach="background" args={[isDark ? "#11100F" : "#EAE3D7"]} />
      <fog attach="fog" args={[isDark ? "#11100F" : "#EAE3D7", 4.5, 11]} />

      <Environment resolution={256} frames={1}>
        {/* Warm daylight window softbox from upper-left */}
        <Lightformer
          form="rect"
          intensity={isDark ? 0.25 : 1.75}
          color={isDark ? "#3E3834" : "#FFF6E8"}
          scale={[4, 3, 1]}
          position={[-3.2, 2.4, 2.4]}
          target={[0, 0.3, 0]}
        />
        {/* Soft architectural room ceiling bounce */}
        <Lightformer
          form="rect"
          intensity={isDark ? 0.2 : 0.85}
          color={isDark ? "#282420" : "#F5EFE6"}
          scale={[6, 6, 1]}
          position={[0, 4, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Warm desk wood underside fill */}
        <Lightformer
          form="rect"
          intensity={isDark ? 0.12 : 0.45}
          color="#C9A882"
          scale={[4, 3, 1]}
          position={[2.8, 0.4, 1.8]}
          target={[0, 0.2, 0]}
        />
      </Environment>

      <hemisphereLight
        ref={hemiLightRef}
        args={[isDark ? "#3B3734" : "#FFF8EE", isDark ? "#191512" : "#B89B7C", isDark ? 0.24 : 0.7]}
      />

      {/* Primary daylight window key (casts shadows in Daylight) */}
      <directionalLight
        ref={dirLightRef}
        position={[-2.6, 3.6, 2.4]}
        color={isDark ? "#4D5566" : "#FFF4E2"}
        intensity={isDark ? 0.16 : 2.15}
        castShadow={!isDark}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-near={0.5}
        shadow-camera-far={10}
        shadow-camera-left={-1.6}
        shadow-camera-right={1.6}
        shadow-camera-top={1.8}
        shadow-camera-bottom={-1.2}
      />

      {/* Overhead Hanging Lamp tungsten SpotLight (casts shadows in Darkroom) */}
      <primitive object={spotTarget} />
      <spotLight
        ref={spotLightRef}
        position={[-0.64, 0.62, 0.12]}
        color="#FFD093"
        intensity={isDark ? 5.6 : 0.0}
        distance={5.5}
        angle={0.82}
        penumbra={0.78}
        decay={1.45}
        castShadow={isDark}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      {/* Subtle warm ambient bounce onto upper wall so embossed typography & wall pins stay softly legible in Darkroom */}
      <pointLight
        position={[0.12, 1.05, 0.28]}
        color="#FFD9A6"
        intensity={isDark ? 1.1 : 0.0}
        distance={3.2}
        decay={1.6}
      />

      {/* Grounded contact shadows beneath all desk objects */}
      <ContactShadows
        key={theme}
        position={[0, 0.001, 0]}
        opacity={isDark ? 0.56 : 0.34}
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
