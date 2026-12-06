"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import { useStudioAudio } from "@/components/studio/AudioProvider";
import { useStudioCursor } from "@/components/studio/StudioCursor";

const BASE_CORD_LENGTH = 0.4;

/**
 * Clean braided pull-string + machined brass pull-bead dropping from
 * offscreen overhead (no distracting visible shade or spotlight cone).
 */
export function HangingLamp3D({
  theme,
  onToggleTheme,
}: {
  theme: StudioTheme;
  onToggleTheme: () => void;
}) {
  const isDark = theme === "darkroom";
  const { playFoley } = useStudioAudio();
  const { setCursorLabel } = useStudioCursor();

  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);

  const rootGroupRef = useRef<THREE.Group>(null);
  const beadGroupRef = useRef<THREE.Group>(null);
  const cordMeshRef = useRef<THREE.Mesh>(null);
  const cordPivotRef = useRef<THREE.Group>(null);

  const dragState = useRef({
    active: false,
    startClientY: 0,
    pullOffset: 0,
    velocity: 0,
    triggeredInDrag: false,
  });

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = dragging ? "grabbing" : "grab";
    } else {
      document.body.style.cursor = "";
    }
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered, dragging]);

  const finishPull = useCallback(
    (didDragPull: boolean) => {
      if (!dragState.current.active) return;
      dragState.current.active = false;
      setDragging(false);

      if (didDragPull || !dragState.current.triggeredInDrag) {
        playFoley("lamp");
        onToggleTheme();
      }
    },
    [onToggleTheme, playFoley]
  );

  useEffect(() => {
    const onWindowPointerMove = (e: PointerEvent) => {
      if (!dragState.current.active) return;
      const dy = Math.max(0, Math.min(0.11, (e.clientY - dragState.current.startClientY) * 0.0012));
      dragState.current.pullOffset = dy;
      if (dy > 0.032) {
        dragState.current.triggeredInDrag = true;
      }
    };
    const onWindowPointerUp = () => {
      if (!dragState.current.active) return;
      const wasDragged = dragState.current.pullOffset > 0.012;
      finishPull(!wasDragged || dragState.current.triggeredInDrag);
    };
    window.addEventListener("pointermove", onWindowPointerMove);
    window.addEventListener("pointerup", onWindowPointerUp);
    return () => {
      window.removeEventListener("pointermove", onWindowPointerMove);
      window.removeEventListener("pointerup", onWindowPointerUp);
    };
  }, [finishPull]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const aspect = state.size.width / Math.max(1, state.size.height);

    // Physically anchored overhead on right-side plaster gap; extends cleanly past top edge on mobile & desktop
    const worldX = aspect < 0.9 ? Math.min(0.35, 0.22 + aspect * 0.22) : 0.42;
    const topAnchorY = 1.88;
    const desktopLen = 1.26 + Math.max(0, Math.min(0.08, (aspect - 1.3) * 0.08));
    const restCordLen = aspect < 0.9 ? 0.94 : desktopLen;

    if (rootGroupRef.current) {
      rootGroupRef.current.position.set(worldX, topAnchorY, 0.08);
      rootGroupRef.current.visible = true;
    }

    const d = dragState.current;
    if (!d.active) {
      const stiffness = 185;
      const damping = 12;
      const accel = -stiffness * d.pullOffset - damping * d.velocity;
      d.velocity += accel * delta;
      d.pullOffset += d.velocity * delta;
      if (Math.abs(d.pullOffset) < 0.0004 && Math.abs(d.velocity) < 0.001) {
        d.pullOffset = 0;
        d.velocity = 0;
      }
    }

    const cordLen = restCordLen + d.pullOffset;
    if (beadGroupRef.current) {
      beadGroupRef.current.position.y = -cordLen;
    }
    if (cordMeshRef.current) {
      cordMeshRef.current.scale.y = cordLen / BASE_CORD_LENGTH;
      cordMeshRef.current.position.y = -cordLen / 2;
    }
    if (cordPivotRef.current) {
      const pendulum = Math.sin(state.clock.elapsedTime * 0.8) * 0.008;
      cordPivotRef.current.rotation.z = pendulum;
    }
  });

  return (
    <group ref={rootGroupRef} position={[0.42, 1.88, 0.08]}>
      <group ref={cordPivotRef}>
        {/* Braided Brass Pull String Dropping From Overhead */}
        <mesh ref={cordMeshRef} position={[0, -BASE_CORD_LENGTH / 2, 0]} castShadow>
          <cylinderGeometry args={[0.0022, 0.0022, BASE_CORD_LENGTH, 8]} />
          <meshStandardMaterial
            color={isDark ? "#D29B56" : "#8E693A"}
            roughness={0.34}
            metalness={0.78}
            emissive="#D98852"
            emissiveIntensity={isDark ? 0.18 : 0.02}
          />
        </mesh>

        {/* Interactive Machined Brass Pull-Bead (rests above the window sightline) */}
        <group
          ref={beadGroupRef}
          position={[0, -BASE_CORD_LENGTH, 0]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            setCursorLabel("PULL LAMP");
          }}
          onPointerOut={() => {
            setHovered(false);
            setCursorLabel(null);
          }}
          onPointerDown={(e) => {
            e.stopPropagation();
            dragState.current.active = true;
            dragState.current.startClientY = e.clientY;
            dragState.current.triggeredInDrag = false;
            setDragging(true);
          }}
        >
          {/* Comfortable invisible hit target (3.4cm radius) */}
          <mesh visible={false}>
            <sphereGeometry args={[0.034, 12, 12]} />
            <meshBasicMaterial />
          </mesh>
          {/* Subtle top brass ferrule */}
          <mesh position={[0, 0.015, 0]}>
            <cylinderGeometry args={[0.0036, 0.005, 0.008, 16]} />
            <meshStandardMaterial color="#C89B5B" roughness={0.24} metalness={0.88} />
          </mesh>
          {/* Turned brass drop weight */}
          <mesh castShadow scale={hovered ? 1.16 : 1.0}>
            <cylinderGeometry args={[0.009, 0.012, 0.028, 22]} />
            <meshStandardMaterial
              color="#D9A35B"
              roughness={0.22}
              metalness={0.88}
              emissive="#D98852"
              emissiveIntensity={hovered || isDark ? 0.4 : 0.06}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
