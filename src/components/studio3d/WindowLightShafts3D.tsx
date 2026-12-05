"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import { WINDOW_SUN_DIRECTION, WINDOW_SUN_ORIGIN } from "./StudioLighting";

const UP = new THREE.Vector3(0, 1, 0);
const SHAFT_LENGTH = 1.6;

/** Soft-edged taper for one light shaft: bright at the sash, gone at the tip. */
function createShaftTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const along = ctx.createLinearGradient(0, 0, 0, canvas.height);
    along.addColorStop(0, "rgba(255,255,255,0.85)");
    along.addColorStop(0.28, "rgba(255,255,255,0.52)");
    along.addColorStop(0.72, "rgba(255,255,255,0.16)");
    along.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = along;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const across = ctx.createLinearGradient(0, 0, canvas.width, 0);
    across.addColorStop(0, "rgba(0,0,0,0)");
    across.addColorStop(0.28, "rgba(0,0,0,1)");
    across.addColorStop(0.72, "rgba(0,0,0,1)");
    across.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = across;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Hollow rectangular frustum: a window-shaped volume instead of a flashlight cone. */
function buildShaftGeometry(
  startWidth: number,
  startDepth: number,
  endWidth: number,
  endDepth: number,
  length: number
): THREE.BufferGeometry {
  const start: Array<[number, number, number]> = [
    [-startWidth / 2, 0, -startDepth / 2],
    [startWidth / 2, 0, -startDepth / 2],
    [startWidth / 2, 0, startDepth / 2],
    [-startWidth / 2, 0, startDepth / 2],
  ];
  const end: Array<[number, number, number]> = [
    [-endWidth / 2, length, -endDepth / 2],
    [endWidth / 2, length, -endDepth / 2],
    [endWidth / 2, length, endDepth / 2],
    [-endWidth / 2, length, endDepth / 2],
  ];

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const offset = positions.length / 3;
    positions.push(...start[i], ...start[j], ...end[j], ...end[i]);
    uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
    indices.push(offset, offset + 1, offset + 2, offset, offset + 2, offset + 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}

export function WindowLightShafts3D({ theme }: { theme: StudioTheme }) {
  const isDark = theme === "darkroom";
  const shaftTexture = useMemo(() => createShaftTexture(), []);
  const shaftGeometry = useMemo(
    () => buildShaftGeometry(0.42, 0.34, 0.82, 0.58, SHAFT_LENGTH),
    []
  );
  const groupRef = useRef<THREE.Group>(null);
  const outerRef = useRef<THREE.MeshBasicMaterial>(null);
  const midRef = useRef<THREE.MeshBasicMaterial>(null);
  const coreRef = useRef<THREE.MeshBasicMaterial>(null);

  const orientation = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(UP, WINDOW_SUN_DIRECTION),
    []
  );

  useEffect(() => {
    return () => {
      shaftTexture.dispose();
      shaftGeometry.dispose();
    };
  }, [shaftTexture, shaftGeometry]);

  useFrame((_, delta) => {
    const step = 1 - Math.exp(-delta * 3.4);
    const fade = (material: THREE.MeshBasicMaterial | null, target: number) => {
      if (!material) return;
      material.opacity = THREE.MathUtils.lerp(material.opacity, isDark ? 0 : target, step);
    };
    fade(outerRef.current, 0.12);
    fade(midRef.current, 0.1);
    fade(coreRef.current, 0.07);

    if (groupRef.current) {
      const visible =
        Math.max(
          outerRef.current?.opacity ?? 0,
          midRef.current?.opacity ?? 0,
          coreRef.current?.opacity ?? 0
        ) > 0.002;
      groupRef.current.visible = visible;
    }
  });

  return (
    <group
      ref={groupRef}
      position={WINDOW_SUN_ORIGIN}
      quaternion={orientation}
      renderOrder={2}
    >
      <mesh geometry={shaftGeometry} renderOrder={2}>
        <meshBasicMaterial
          ref={outerRef}
          map={shaftTexture}
          color="#FFD49A"
          transparent
          opacity={isDark ? 0 : 0.12}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <mesh geometry={shaftGeometry} scale={[0.66, 1, 0.7]} renderOrder={2}>
        <meshBasicMaterial
          ref={midRef}
          map={shaftTexture}
          color="#FFE3B6"
          transparent
          opacity={isDark ? 0 : 0.1}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <mesh geometry={shaftGeometry} scale={[0.36, 1, 0.4]} renderOrder={2}>
        <meshBasicMaterial
          ref={coreRef}
          map={shaftTexture}
          color="#FFF1D6"
          transparent
          opacity={isDark ? 0 : 0.07}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
