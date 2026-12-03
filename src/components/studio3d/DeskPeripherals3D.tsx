"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import { createFeltPBR, disposeTextureSet } from "@/lib/studio-textures";

interface KeycapSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  color: string;
}

function build65PercentLayout(): KeycapSpec[] {
  const keys: KeycapSpec[] = [];
  const u = 0.019;
  const gap = 0.0018;
  const totalW = 16 * u;
  const totalD = 5 * u;

  const pushRow = (
    rowIdx: number,
    widths: number[],
    accents: Record<number, string> = {},
    modIndices: number[] = []
  ) => {
    let cursorX = -totalW / 2;
    const z = -totalD / 2 + (rowIdx + 0.5) * u;
    widths.forEach((wu, idx) => {
      const w = wu * u - gap;
      const x = cursorX + (wu * u) / 2;
      const color =
        accents[idx] ??
        (modIndices.includes(idx) ? "#3B3733" : "#EAE4D8");
      keys.push({ x, z, w, d: u - gap, color });
      cursorX += wu * u;
    });
  };

  // Row 0: Esc + numbers + Backspace + Del
  pushRow(
    0,
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1],
    { 0: "#C26D3A" },
    [13, 14]
  );
  // Row 1: Tab + QWERTY + |\ + PgUp
  pushRow(
    1,
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 1],
    {},
    [0, 13, 14]
  );
  // Row 2: Caps + ASDF + Enter + PgDn
  pushRow(
    2,
    [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25, 1],
    { 12: "#C26D3A" },
    [0, 13]
  );
  // Row 3: Shifts + ZXCV + Arrows + End
  pushRow(
    3,
    [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75, 1, 1],
    {},
    [0, 11, 12, 13]
  );
  // Row 4: Bottom row + 6.25u Space + Arrows
  pushRow(
    4,
    [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1, 1],
    {},
    [0, 1, 2, 4, 5, 6, 7, 8, 9]
  );

  return keys;
}

export function DeskPeripherals3D({ theme }: { theme: StudioTheme }) {
  const feltTextures = useMemo(() => createFeltPBR(), []);
  const keySpecs = useMemo(() => build65PercentLayout(), []);
  const keyMeshRef = useRef<THREE.InstancedMesh>(null);
  const keyboardGroupRef = useRef<THREE.Group>(null);
  const [kbHovered, setKbHovered] = useState(false);

  useEffect(() => {
    return () => disposeTextureSet(feltTextures);
  }, [feltTextures]);

  useEffect(() => {
    const mesh = keyMeshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    keySpecs.forEach((k, i) => {
      dummy.position.set(k.x, 0.0175, k.z);
      dummy.scale.set(k.w, 0.0085, k.d);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.set(k.color);
      mesh.setColorAt(i, color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [keySpecs]);

  useFrame((_, delta) => {
    if (!keyboardGroupRef.current) return;
    const targetY = kbHovered ? 0.0045 : 0.004;
    keyboardGroupRef.current.position.y = THREE.MathUtils.lerp(
      keyboardGroupRef.current.position.y,
      targetY,
      1 - Math.exp(-delta * 12)
    );
  });

  const isDark = theme === "darkroom";

  return (
    <group>
      {/* Wool Felt Desk Mat (top sits at Y = 0.004) */}
      <RoundedBox
        args={[0.74, 0.004, 0.38]}
        radius={0.002}
        smoothness={2}
        position={[0, 0.002, 0.08]}
        receiveShadow
        raycast={() => null}
      >
        <meshStandardMaterial
          map={feltTextures.map}
          bumpMap={feltTextures.bumpMap}
          bumpScale={0.0015}
          color={isDark ? "#D2CBC0" : "#FFFFFF"}
          roughness={0.95}
          metalness={0.0}
        />
      </RoundedBox>

      {/* 65% Anodized Aluminum Mechanical Keyboard */}
      <group
        ref={keyboardGroupRef}
        position={[-0.04, 0.004, 0.09]}
        rotation={[0.068, 0, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setKbHovered(true);
        }}
        onPointerOut={() => setKbHovered(false)}
      >
        {/* Outer anodized frame */}
        <RoundedBox
          args={[0.318, 0.018, 0.108]}
          radius={0.004}
          smoothness={3}
          position={[0, 0.009, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#272422" roughness={0.34} metalness={0.78} />
        </RoundedBox>
        {/* Dark brass switch plate */}
        <mesh position={[0, 0.015, 0]} receiveShadow>
          <boxGeometry args={[0.304, 0.003, 0.095]} />
          <meshStandardMaterial color="#594734" roughness={0.4} metalness={0.6} />
        </mesh>
        {/* Sculpted Instanced Keycaps */}
        <instancedMesh
          ref={keyMeshRef}
          args={[undefined, undefined, keySpecs.length]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial roughness={0.55} metalness={0.06} />
        </instancedMesh>
      </group>

      {/* Minimalist Sculpted Wireless Mouse */}
      <group position={[0.22, 0.004, 0.1]} rotation={[0, -0.105, 0]}>
        {/* Mouse base pad */}
        <mesh position={[0, 0.0025, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.028, 0.03, 0.005, 24]} />
          <meshStandardMaterial color="#1F1D1B" roughness={0.5} metalness={0.2} />
        </mesh>
        {/* Sculpted matte upper dome */}
        <mesh position={[0, 0.008, 0]} scale={[0.92, 0.48, 1.55]} castShadow receiveShadow>
          <sphereGeometry args={[0.032, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
          <meshStandardMaterial color="#34302C" roughness={0.44} metalness={0.14} />
        </mesh>
        {/* Machined metal scroll wheel */}
        <mesh position={[0, 0.021, -0.024]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.0045, 0.0045, 0.006, 16]} />
          <meshStandardMaterial color="#C8C2B8" roughness={0.25} metalness={0.85} />
        </mesh>
      </group>
    </group>
  );
}
