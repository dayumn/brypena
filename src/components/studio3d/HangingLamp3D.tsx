"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import { useStudioAudio } from "@/components/studio/AudioProvider";
import { useStudioCursor } from "@/components/studio/StudioCursor";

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

  useFrame((state, delta) => {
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

    const baseCordLen = 0.52;
    const cordLen = baseCordLen + d.pullOffset;
    if (beadGroupRef.current) {
      beadGroupRef.current.position.y = -cordLen;
    }
    if (cordMeshRef.current) {
      cordMeshRef.current.scale.y = cordLen / baseCordLen;
      cordMeshRef.current.position.y = -cordLen / 2;
    }
    if (cordPivotRef.current) {
      const pendulum = Math.sin(state.clock.elapsedTime * 0.8) * 0.008;
      cordPivotRef.current.rotation.z = pendulum;
    }
  });

  return (
    <group position={[-0.56, 1.04, 0.16]}>
      <group ref={cordPivotRef}>
        {/* Braided Brass Pull String Dropping From Overhead */}
        <mesh ref={cordMeshRef} position={[0, -0.26, 0]} castShadow>
          <cylinderGeometry args={[0.0018, 0.0018, 0.52, 8]} />
          <meshStandardMaterial
            color={isDark ? "#D29B56" : "#8E693A"}
            roughness={0.34}
            metalness={0.78}
            emissive="#D98852"
            emissiveIntensity={isDark ? 0.18 : 0.02}
          />
        </mesh>

        {/* Interactive Machined Brass Pull-Bead (sits cleanly at y = 0.44m in world space) */}
        <group
          ref={beadGroupRef}
          position={[0, -0.52, 0]}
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
            <cylinderGeometry args={[0.0032, 0.0045, 0.008, 16]} />
            <meshStandardMaterial color="#C89B5B" roughness={0.24} metalness={0.88} />
          </mesh>
          {/* Turned brass drop weight */}
          <mesh castShadow scale={hovered ? 1.16 : 1.0}>
            <cylinderGeometry args={[0.0075, 0.01, 0.026, 22]} />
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
