"use client";

import { Component, type MutableRefObject, type ReactNode, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { useStudioTheme } from "@/components/studio/StudioThemeProvider";
import { useStudioAudio } from "@/components/studio/AudioProvider";
import { type GraphicsTier, getGraphicsTier, TIER_BUDGETS } from "@/lib/device-tier";
import type { StudioStoryBeatId, StudioViewId } from "@/lib/studio-camera";
import { StudioLighting } from "./StudioLighting";
import { WindowLightShafts3D } from "./WindowLightShafts3D";
import { StudioDustMotes3D } from "./StudioDustMotes3D";
import { StudioRoomGeometry } from "./StudioRoomGeometry";
import { StudioMonitor3D } from "./StudioMonitor3D";
import { DeskPeripherals3D } from "./DeskPeripherals3D";
import { HangingLamp3D } from "./HangingLamp3D";
import { StudioCameraController } from "./StudioCameraController";
import { StudioWallProps3D } from "./StudioWallProps3D";
import { DeskLeftProps3D } from "./DeskLeftProps3D";
import { DeskRightProps3D } from "./DeskRightProps3D";
import type { StudioInspectTarget } from "./StudioObjectModal";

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
  mode = "beyond",
  activeView,
  activeStoryBeat = null,
  screenVariant = "hero",
  allowWheelReenter = false,
  zoomProgressRef,
  exitProgressRef,
  enteringScreen,
  startFromScreen,
  paused = false,
  onEnterScreen,
  onOpenContact,
  onSelectView,
  onInspectObject,
  fallback,
}: {
  mode?: "flow" | "beyond";
  activeView: StudioViewId;
  activeStoryBeat?: StudioStoryBeatId | null;
  screenVariant?: "hero" | "beyond-intro" | "beyond" | "finale";
  allowWheelReenter?: boolean;
  zoomProgressRef?: MutableRefObject<number>;
  exitProgressRef?: MutableRefObject<number>;
  enteringScreen: boolean;
  startFromScreen: boolean;
  paused?: boolean;
  onEnterScreen: () => void;
  onOpenContact?: () => void;
  onSelectView: (view: StudioViewId) => void;
  onInspectObject?: (target: StudioInspectTarget) => void;
  fallback: ReactNode;
}) {
  const { theme, toggleTheme } = useStudioTheme();
  const { isPlaying } = useStudioAudio();
  const [tier, setTier] = useState<GraphicsTier>(() => getGraphicsTier());
  const budget = TIER_BUDGETS[tier];
  const [dpr, setDpr] = useState(() =>
    typeof window !== "undefined"
      ? Math.min(window.devicePixelRatio || 1, budget.dprMax)
      : budget.dprMax
  );
  const [contextLost, setContextLost] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncTier = () => {
      const next = getGraphicsTier();
      setTier(next);
      setDpr(Math.min(window.devicePixelRatio || 1, TIER_BUDGETS[next].dprMax));
    };
    window.addEventListener("resize", syncTier);
    return () => window.removeEventListener("resize", syncTier);
  }, []);

  useEffect(() => {
    const canvas = containerRef.current?.querySelector("canvas");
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
      <div
        ref={containerRef}
        className={
          paused
            ? "pointer-events-none invisible fixed inset-0 z-0 h-dvh w-screen opacity-0"
            : "fixed inset-0 z-0 h-dvh w-screen"
        }
      >
        <Canvas
          shadows="soft"
          frameloop={paused ? "demand" : "always"}
          dpr={dpr}
          camera={{
            position: startFromScreen ? [0, 0.33, 0.285] : [0, 0.41, 1.14],
            fov: 38,
            near: 0.05,
            far: 25,
          }}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 0.96,
          }}
        >
          <PerformanceMonitor
            onDecline={() => {
              if (!paused) setDpr(1);
            }}
            onIncline={() => {
              if (!paused) setDpr(Math.min(window.devicePixelRatio || 1, budget.dprMax));
            }}
          />
          <StudioCameraController
            mode={mode}
            activeView={activeView}
            zoomProgressRef={zoomProgressRef}
            exitProgressRef={exitProgressRef}
            enteringScreen={enteringScreen}
            startFromScreen={startFromScreen}
          />
          <StudioLighting theme={theme} tier={tier} />
          <WindowLightShafts3D theme={theme} />
          <StudioRoomGeometry theme={theme} tier={tier} />
          <StudioWallProps3D
            theme={theme}
            activeStoryBeat={activeStoryBeat}
            onInspect={onInspectObject ?? (() => {})}
          />
          <DeskPeripherals3D theme={theme} />
          <DeskLeftProps3D
            theme={theme}
            tier={tier}
            loadHirono={!paused}
            onInspect={onInspectObject ?? (() => {})}
          />
          <DeskRightProps3D
            theme={theme}
            isAudioPlaying={isPlaying}
            activeStoryBeat={activeStoryBeat}
            onInspect={onInspectObject ?? (() => {})}
          />
          <StudioMonitor3D
            theme={theme}
            tier={tier}
            activeView={activeView}
            screenVariant={screenVariant}
            allowWheelReenter={allowWheelReenter}
            exitProgressRef={exitProgressRef}
            onEnterWork={onEnterScreen}
            onOpenContact={onOpenContact}
            onSelectView={onSelectView}
          />
          <HangingLamp3D theme={theme} onToggleTheme={toggleTheme} />
          <StudioDustMotes3D theme={theme} tier={tier} />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
