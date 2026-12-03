"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import { useStudioAudio } from "@/components/studio/AudioProvider";

export function HangingLamp3D({
  theme,
  onToggleTheme,
}: {
  theme: StudioTheme;
  onToggleTheme: () => void;
}) {
  const isDark = theme === "darkroom";
  const { playFoley } = useStudioAudio();

  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);

  const beadGroupRef = useRef<THREE.Group>(null);
  const cordMeshRef = useRef<THREE.Mesh>(null);
  const shadeGroupRef = useRef<THREE.Group>(null);
  const coneMatRef = useRef<THREE.ShaderMaterial>(null);

  const dragState = useRef({
    active: false,
    startClientY: 0,
    pullOffset: 0,
    velocity: 0,
    triggeredInDrag: false,
  });

  // Spun-metal architectural shade lathe profile
  const shadeGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.022, 0.145),
      new THREE.Vector2(0.045, 0.135),
      new THREE.Vector2(0.095, 0.095),
      new THREE.Vector2(0.138, 0.032),
      new THREE.Vector2(0.148, 0.0),
      new THREE.Vector2(0.143, 0.0),
      new THREE.Vector2(0.132, 0.03),
      new THREE.Vector2(0.09, 0.09),
      new THREE.Vector2(0.042, 0.13),
      new THREE.Vector2(0.022, 0.14),
    ];
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  // Soft gradient volumetric cone shader (Darkroom only)
  const coneUniforms = useMemo(
    () => ({
      uOpacity: { value: isDark ? 0.14 : 0.0 },
      uColor: { value: new THREE.Color("#FFD294") },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    return () => {
      shadeGeometry.dispose();
    };
  }, [shadeGeometry]);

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
      if (dy > 0.035) {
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
      // Damped harmonic spring snap-back
      const stiffness = 175;
      const damping = 11.5;
      const accel = -stiffness * d.pullOffset - damping * d.velocity;
      d.velocity += accel * delta;
      d.pullOffset += d.velocity * delta;
      if (Math.abs(d.pullOffset) < 0.0004 && Math.abs(d.velocity) < 0.001) {
        d.pullOffset = 0;
        d.velocity = 0;
      }
    }

    const baseCordLen = 0.25;
    const cordLen = baseCordLen + d.pullOffset;
    if (beadGroupRef.current) {
      beadGroupRef.current.position.y = -0.02 - cordLen;
    }
    if (cordMeshRef.current) {
      cordMeshRef.current.scale.y = cordLen / baseCordLen;
      cordMeshRef.current.position.y = -0.02 - cordLen / 2;
    }

    if (shadeGroupRef.current) {
      const sway = Math.sin(state.clock.elapsedTime * 0.6) * 0.006;
      shadeGroupRef.current.rotation.z = -0.07 + sway - d.pullOffset * 0.35;
    }

    if (coneMatRef.current) {
      coneMatRef.current.uniforms.uOpacity.value = THREE.MathUtils.lerp(
        coneMatRef.current.uniforms.uOpacity.value,
        isDark ? 0.11 : 0.0,
        1 - Math.exp(-delta * 5)
      );
    }
  });

  return (
    <group position={[-0.64, 0.68, 0.12]}>
      {/* Matte Braided Power Cord Rising to Ceiling */}
      <mesh position={[0, 0.85, 0]} raycast={() => null}>
        <cylinderGeometry args={[0.0035, 0.0035, 1.42, 8]} />
        <meshStandardMaterial color="#1F1D1B" roughness={0.85} />
      </mesh>

      <group ref={shadeGroupRef} rotation={[0, 0, -0.07]}>
        {/* Turned Brushed Brass Socket Collar */}
        <mesh position={[0, 0.165, 0]} castShadow>
          <cylinderGeometry args={[0.021, 0.025, 0.05, 24]} />
          <meshStandardMaterial color="#C89B5B" roughness={0.26} metalness={0.88} />
        </mesh>

        {/* Architectural Spun-Metal Shade */}
        <mesh geometry={shadeGeometry} castShadow receiveShadow>
          <meshStandardMaterial
            color="#262320"
            roughness={0.38}
            metalness={0.62}
            side={THREE.FrontSide}
          />
        </mesh>

        {/* Warm Reflective Brass Inner Liner */}
        <mesh position={[0, 0.068, 0]} rotation={[0, 0, 0]}>
          <coneGeometry args={[0.138, 0.132, 32, 1, true]} />
          <meshStandardMaterial
            color="#D9A864"
            roughness={0.32}
            metalness={0.78}
            side={THREE.BackSide}
            emissive="#FFBA66"
            emissiveIntensity={isDark ? 0.45 : 0.02}
          />
        </mesh>

        {/* Frosted Tungsten Glass Bulb */}
        <mesh position={[0, 0.032, 0]}>
          <sphereGeometry args={[0.028, 20, 16]} />
          <meshStandardMaterial
            color="#FFF4DF"
            emissive="#FFD194"
            emissiveIntensity={isDark ? 2.6 : 0.18}
            roughness={0.22}
          />
        </mesh>

        {/* Soft Fresnel-Faded Volumetric Light Cone (Darkroom only) */}
        <mesh
          position={[0, -0.34, 0]}
          rotation={[0, 0, 0.14]}
          raycast={() => null}
        >
          <coneGeometry args={[0.56, 0.78, 48, 1, true]} />
          <shaderMaterial
            ref={coneMatRef}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
            uniforms={coneUniforms}
            vertexShader={`
              varying vec2 vUv;
              varying vec3 vNormalView;
              varying vec3 vViewPos;
              void main() {
                vUv = uv;
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                vViewPos = -mvPosition.xyz;
                vNormalView = normalize(normalMatrix * normal);
                gl_Position = projectionMatrix * mvPosition;
              }
            `}
            fragmentShader={`
              uniform float uOpacity;
              uniform vec3 uColor;
              varying vec2 vUv;
              varying vec3 vNormalView;
              varying vec3 vViewPos;
              void main() {
                float radial = pow(abs(dot(normalize(vNormalView), normalize(vViewPos))), 2.2);
                float vertical = pow(vUv.y, 1.7) * smoothstep(0.0, 0.4, vUv.y);
                gl_FragColor = vec4(uColor, radial * vertical * uOpacity);
              }
            `}
          />
        </mesh>

        {/* Braided Brass Pull Cord */}
        <mesh ref={cordMeshRef} position={[0, -0.145, 0]} castShadow>
          <cylinderGeometry args={[0.0018, 0.0018, 0.25, 8]} />
          <meshStandardMaterial color="#B58A4E" roughness={0.35} metalness={0.75} />
        </mesh>

        {/* Interactive Machined Brass Pull-Bead */}
        <group
          ref={beadGroupRef}
          position={[0, -0.27, 0]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={() => setHovered(false)}
          onPointerDown={(e) => {
            e.stopPropagation();
            dragState.current.active = true;
            dragState.current.startClientY = e.clientY;
            dragState.current.triggeredInDrag = false;
            setDragging(true);
          }}
        >
          {/* Invisible comfortable hit sphere (3.2cm radius) so clicking/grabbing is effortless */}
          <mesh visible={false}>
            <sphereGeometry args={[0.032, 12, 12]} />
            <meshBasicMaterial />
          </mesh>
          <mesh castShadow scale={hovered ? 1.15 : 1.0}>
            <cylinderGeometry args={[0.0085, 0.01, 0.026, 20]} />
            <meshStandardMaterial
              color="#D49B54"
              roughness={0.22}
              metalness={0.88}
              emissive="#D98852"
              emissiveIntensity={hovered || isDark ? 0.35 : 0.05}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
