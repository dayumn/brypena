"use client";

import { Component, type ReactNode, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { useStudioTheme } from "@/components/studio/StudioThemeProvider";
import type { StudioViewId } from "@/lib/studio-camera";
import { StudioLighting } from "./StudioLighting";
import { StudioRoomGeometry } from "./StudioRoomGeometry";
import { StudioMonitor3D } from "./StudioMonitor3D";
import { DeskPeripherals3D } from "./DeskPeripherals3D";
import { HangingLamp3D } from "./HangingLamp3D";
import { StudioCameraController } from "./StudioCameraController";

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function StudioCanvas({
  activeView,
  workPortalOpen,
  onEnterWork,
  onSelectView,
  fallback,
}: {
  activeView: StudioViewId;
  workPortalOpen: boolean;
  onEnterWork: () => void;
  onSelectView: (view: StudioViewId) => void;
  fallback: ReactNode;
}) {
  const { theme, toggleTheme } = useStudioTheme();
  const [dpr, setDpr] = useState(1.5);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const canvas = document.querySelector("canvas");
    if (!canvas) return;
    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    canvas.addEventListener("webglcontextlost", onLost);
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, []);

  if (contextLost) return <>{fallback}</>;

  return (
    <CanvasErrorBoundary fallback={fallback}>
      <div className="fixed inset-0 z-0 h-dvh w-screen">
        <Canvas
          shadows
          dpr={dpr}
          camera={{ position: [0, 0.48, 1.72], fov: 40, near: 0.05, far: 25 }}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.04,
          }}
        >
          <PerformanceMonitor
            onDecline={() => setDpr(1)}
            onIncline={() => setDpr(1.75)}
          />
          <StudioCameraController activeView={activeView} />
          <StudioLighting theme={theme} />
          <StudioRoomGeometry theme={theme} />
          <DeskPeripherals3D theme={theme} />
          <StudioMonitor3D
            theme={theme}
            activeView={activeView}
            workPortalOpen={workPortalOpen}
            onEnterWork={onEnterWork}
            onSelectView={onSelectView}
          />
          <HangingLamp3D theme={theme} onToggleTheme={toggleTheme} />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
