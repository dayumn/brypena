"use client";

import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import { type GraphicsTier, TIER_BUDGETS } from "@/lib/device-tier";
import { DESK_BOUNDS } from "@/lib/studio-camera";
import {
  createPlasterPBR,
  createWallEngravedPBR,
  createWoodPBR,
  disposeTextureSet,
} from "@/lib/studio-textures";

const noopRaycast = () => null;

export function StudioRoomGeometry({
  theme,
  tier = "desktop",
}: {
  theme: StudioTheme;
  tier?: GraphicsTier;
}) {
  const budget = TIER_BUDGETS[tier];
  const woodTextures = useMemo(() => createWoodPBR(theme, budget.pbrSize), [theme, budget.pbrSize]);
  const plasterTextures = useMemo(() => createPlasterPBR(theme, budget.pbrSize), [theme, budget.pbrSize]);
  const wallEngraved = useMemo(
    () => createWallEngravedPBR(theme, budget.engravedW, budget.engravedH),
    [theme, budget.engravedW, budget.engravedH]
  );

  useEffect(() => {
    return () => {
      disposeTextureSet(woodTextures);
      disposeTextureSet(plasterTextures);
      disposeTextureSet(wallEngraved);
    };
  }, [woodTextures, plasterTextures, wallEngraved]);

  const legHeight = Math.abs(DESK_BOUNDS.legFloorY) - DESK_BOUNDS.thickness;
  const legCenterY = -DESK_BOUNDS.thickness - legHeight / 2;
  const isDark = theme === "darkroom";
  const size = useThree((s) => s.size);
  const isPortrait = size.width / Math.max(1, size.height) < 0.9;

  return (
    <group>
      {/* Natural Oak / Walnut Desk Tabletop (top face sits cleanly at Y = 0) */}
      <RoundedBox
        args={[DESK_BOUNDS.width, DESK_BOUNDS.thickness, DESK_BOUNDS.depth]}
        radius={0.008}
        smoothness={4}
        position={[0, -DESK_BOUNDS.thickness / 2, 0]}
        receiveShadow
        castShadow
        raycast={noopRaycast}
      >
        <meshStandardMaterial
          map={woodTextures.map}
          bumpMap={woodTextures.bumpMap}
          bumpScale={0.0028}
          roughnessMap={woodTextures.roughnessMap}
          roughness={0.62}
          metalness={0.04}
        />
      </RoundedBox>

      {/* Architectural Dark-Bronze Steel Trestle Legs & Under-Desk Apron */}
      {[-0.82, 0.82].map((xPos) => (
        <group key={xPos} position={[xPos, legCenterY, 0]}>
          <mesh position={[0, 0, -0.3]} castShadow receiveShadow raycast={noopRaycast}>
            <boxGeometry args={[0.04, legHeight, 0.04]} />
            <meshStandardMaterial color="#252220" roughness={0.48} metalness={0.65} />
          </mesh>
          <mesh position={[0, 0, 0.3]} castShadow receiveShadow raycast={noopRaycast}>
            <boxGeometry args={[0.04, legHeight, 0.04]} />
            <meshStandardMaterial color="#252220" roughness={0.48} metalness={0.65} />
          </mesh>
          <mesh position={[0, legHeight / 2 - 0.02, 0]} raycast={noopRaycast}>
            <boxGeometry args={[0.04, 0.03, 0.64]} />
            <meshStandardMaterial color="#252220" roughness={0.48} metalness={0.65} />
          </mesh>
          <mesh position={[0, -legHeight / 2 + 0.015, 0]} raycast={noopRaycast}>
            <boxGeometry args={[0.042, 0.028, 0.68]} />
            <meshStandardMaterial color="#252220" roughness={0.48} metalness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Under-desk modesty beam */}
      <mesh position={[0, -0.09, -0.24]} receiveShadow raycast={noopRaycast}>
        <boxGeometry args={[1.6, 0.08, 0.028]} />
        <meshStandardMaterial
          color={isDark ? "#2F2218" : "#8F6E4A"}
          roughness={0.68}
          metalness={0.04}
        />
      </mesh>

      {/* Matte Limewash Rear Studio Wall */}
      <mesh
        position={[0, 0.72, DESK_BOUNDS.wallZ - 0.02]}
        receiveShadow
        raycast={noopRaycast}
      >
        <boxGeometry args={[4.4, 3.0, 0.04]} />
        <meshStandardMaterial
          map={plasterTextures.map}
          bumpMap={plasterTextures.bumpMap}
          bumpScale={0.004}
          roughnessMap={plasterTextures.roughnessMap}
          roughness={0.94}
          metalness={0.0}
        />
      </mesh>

      {/* Architectural Left Wall Return (frames sunlit window side without ever showing void) */}
      <mesh
        position={[-1.9, 0.72, 0.65]}
        rotation={[0, Math.PI / 2, 0]}
        receiveShadow
        raycast={noopRaycast}
      >
        <planeGeometry args={[2.5, 3.0]} />
        <meshStandardMaterial
          map={plasterTextures.map}
          bumpMap={plasterTextures.bumpMap}
          bumpScale={0.003}
          roughness={0.94}
        />
      </mesh>

      {/* Architectural Right Wall Return */}
      <mesh
        position={[1.9, 0.72, 0.65]}
        rotation={[0, -Math.PI / 2, 0]}
        receiveShadow
        raycast={noopRaycast}
      >
        <planeGeometry args={[2.5, 3.0]} />
        <meshStandardMaterial
          map={plasterTextures.map}
          bumpMap={plasterTextures.bumpMap}
          bumpScale={0.003}
          roughness={0.94}
        />
      </mesh>

      {/* Warm Timber Floor Plane */}
      <mesh
        position={[0, DESK_BOUNDS.legFloorY, 0.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        raycast={noopRaycast}
      >
        <planeGeometry args={[4.6, 3.2]} />
        <meshStandardMaterial
          color={isDark ? "#171411" : "#CFC4B3"}
          roughness={0.86}
          metalness={0.02}
        />
      </mesh>

      {/* Baseboard Skirting Along Rear Wall */}
      <mesh
        position={[0, DESK_BOUNDS.legFloorY + 0.055, DESK_BOUNDS.wallZ + 0.006]}
        receiveShadow
        raycast={noopRaycast}
      >
        <boxGeometry args={[4.0, 0.11, 0.014]} />
        <meshStandardMaterial color={isDark ? "#24201C" : "#DDD4C6"} roughness={0.78} />
      </mesh>

      {/* Full-Width Low-Relief Engraved Wall Typography ("BRYANT PEÑA") */}
      <mesh
        position={[0, 0.72, DESK_BOUNDS.wallZ + 0.002]}
        scale={isPortrait ? [0.47, 0.47, 1] : [1, 1, 1]}
        raycast={noopRaycast}
      >
        <planeGeometry args={[2.14, 0.37]} />
        <meshStandardMaterial
          map={wallEngraved.map}
          bumpMap={wallEngraved.bumpMap}
          bumpScale={0.012}
          transparent
          opacity={isDark ? 0.94 : 0.88}
          roughness={0.95}
          metalness={0.0}
          depthWrite={false}
          side={THREE.FrontSide}
        />
      </mesh>
    </group>
  );
}
