"use client";

import { useMemo } from "react";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import { type GraphicsTier, TIER_BUDGETS } from "@/lib/device-tier";
import { WINDOW_SUN_DIRECTION, WINDOW_SUN_ORIGIN } from "./StudioLighting";

const UP = new THREE.Vector3(0, 1, 0);

export function StudioDustMotes3D({
  theme,
  tier = "desktop",
}: {
  theme: StudioTheme;
  tier?: GraphicsTier;
}) {
  const isDark = theme === "darkroom";
  const budget = TIER_BUDGETS[tier];

  const { beamPosition, beamRotation } = useMemo(() => {
    const start = new THREE.Vector3(...WINDOW_SUN_ORIGIN);
    const center = start.clone().addScaledVector(WINDOW_SUN_DIRECTION, 0.72);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(UP, WINDOW_SUN_DIRECTION);
    return {
      beamPosition: center.toArray() as [number, number, number],
      beamRotation: new THREE.Euler().setFromQuaternion(quaternion),
    };
  }, []);

  return (
    <group>
      {/* Motes riding the window beam */}
      <group position={beamPosition} rotation={beamRotation}>
        <Sparkles
          count={budget.beamMotes}
          scale={[0.55, 1.3, 0.42]}
          size={isDark ? 0.14 : 0.18}
          speed={isDark ? 0.08 : 0.18}
          opacity={isDark ? 0.16 : 0.5}
          color="#FFE9C9"
          noise={0.35}
        />
      </group>

      {/* A looser drift over the desktop so the air never feels dead */}
      <Sparkles
        position={[0, 0.24, 0.12]}
        count={budget.ambientMotes}
        scale={[1.5, 0.85, 0.75]}
        size={isDark ? 0.11 : 0.14}
        speed={isDark ? 0.05 : 0.11}
        opacity={isDark ? 0.1 : 0.3}
        color="#FFE3C0"
        noise={0.25}
      />
    </group>
  );
}
