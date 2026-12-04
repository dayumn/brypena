"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { useStudioCursor } from "@/components/studio/StudioCursor";

export function HironoFigurine3D({
  position = [-0.63, 0, -0.18],
  rotationY = 0.28,
}: {
  position?: [number, number, number];
  rotationY?: number;
}) {
  const { setCursorLabel } = useStudioCursor();
  const [hovered, setHovered] = useState(false);
  const [modelGroup, setModelGroup] = useState<THREE.Group | null>(null);
  const bobGroupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    let cancelled = false;
    let loadedRoot: THREE.Group | null = null;
    let materialInstance: THREE.MeshStandardMaterial | null = null;
    const loadedTextures: THREE.Texture[] = [];

    const texLoader = new THREE.TextureLoader();
    const loadTex = (url: string, isColor = false): THREE.Texture => {
      const tex = texLoader.load(url);
      if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      loadedTextures.push(tex);
      return tex;
    };

    const colorMap = loadTex("/models/hirono/Color.jpg", true);
    const normalMap = loadTex("/models/hirono/Normal.jpg");
    const roughnessMap = loadTex("/models/hirono/roughness.jpg");
    const metallicMap = loadTex("/models/hirono/metallic.jpg");

    materialInstance = new THREE.MeshStandardMaterial({
      map: colorMap,
      normalMap,
      roughnessMap,
      metalnessMap: metallicMap,
      roughness: 0.85,
      metalness: 0.14,
    });

    const validHironoPaths = new Set([
      "/models/hirono/hirono.fbx",
      "/models/hirono/Color.jpg",
      "/models/hirono/Normal.jpg",
      "/models/hirono/roughness.jpg",
      "/models/hirono/metallic.jpg",
    ]);

    const manager = new THREE.LoadingManager();
    manager.setURLModifier((url) => {
      if (url.startsWith("data:") || url.startsWith("blob:")) return url;
      const pathname = url.replace(/^https?:\/\/[^/]+/, "");
      if (validHironoPaths.has(pathname)) return url;
      const lower = pathname.toLowerCase();
      if (lower.includes("normal")) return "/models/hirono/Normal.jpg";
      if (lower.includes("roughness")) return "/models/hirono/roughness.jpg";
      if (lower.includes("metallic")) return "/models/hirono/metallic.jpg";
      if (
        lower.includes("color") ||
        lower.endsWith(".jpg") ||
        lower.endsWith(".jpeg") ||
        lower.endsWith(".png")
      ) {
        return "/models/hirono/Color.jpg";
      }
      return url;
    });

    const fbxLoader = new FBXLoader(manager);
    fbxLoader.load(
      "/models/hirono/hirono.fbx",
      (fbx) => {
        if (cancelled) {
          fbx.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.geometry?.dispose();
            }
          });
          return;
        }

        fbx.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.material = materialInstance!;
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        // Auto-normalize height to ~11.8cm figurine standing flush on y = 0
        fbx.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(fbx);
        const size = new THREE.Vector3();
        box.getSize(size);
        const targetHeight = 0.118;
        const scale = size.y > 0.0001 ? targetHeight / size.y : 0.01;
        fbx.scale.multiplyScalar(scale);

        fbx.updateMatrixWorld(true);
        const scaledBox = new THREE.Box3().setFromObject(fbx);
        const center = new THREE.Vector3();
        scaledBox.getCenter(center);

        const wrapper = new THREE.Group();
        fbx.position.set(-center.x, -scaledBox.min.y, -center.z);
        wrapper.add(fbx);

        loadedRoot = wrapper;
        setModelGroup(wrapper);
      },
      undefined,
      () => {
        // Non-fatal fallback if WebGL environment blocks static model fetch
      }
    );

    return () => {
      cancelled = true;
      if (loadedRoot) {
        loadedRoot.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.geometry?.dispose();
          }
        });
      }
      materialInstance?.dispose();
      loadedTextures.forEach((t) => t.dispose());
    };
  }, []);

  useFrame((_, delta) => {
    const g = bobGroupRef.current;
    if (!g) return;
    const k = 1 - Math.exp(-10 * delta);
    g.position.y = THREE.MathUtils.lerp(g.position.y, hovered ? 0.006 : 0, k);
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, hovered ? -0.04 : 0, k);
  });

  if (!modelGroup) return null;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        setCursorLabel("HIRONO · ANIK-ANIK");
      }}
      onPointerOut={() => {
        setHovered(false);
        setCursorLabel(null);
      }}
    >
      <group ref={bobGroupRef}>
        <primitive object={modelGroup} />
      </group>
    </group>
  );
}
