"use client";
import { useRef, useState } from "react";
import { BootSequence } from "@/components/studio/BootSequence";
import { CameraRig } from "@/components/studio/CameraRig";
import { MonitorFinale } from "@/components/studio/MonitorFinale";
import { MonitorPortal } from "@/components/studio/MonitorPortal";
import { RoomNav, type ActId } from "@/components/studio/RoomNav";
import { StudioLamp } from "@/components/studio/StudioLamp";
import { CraftIndex } from "@/components/work/CraftIndex";
import { FlagshipGrid } from "@/components/work/FlagshipGrid";
import { WallStage } from "@/components/wall/WallStage";
import { DeskStage } from "@/components/desk/DeskStage";

export default function HomePage() {
  const [activeAct, setActiveAct] = useState<ActId>("studio");
  const [compactLamp, setCompactLamp] = useState(false);
  const scrollToRef = useRef<(id: ActId) => void>(() => {});

  return (
    <>
      <BootSequence />
      <StudioLamp compact={compactLamp} />
      <CameraRig
        onActChange={setActiveAct}
        onCompactLampChange={setCompactLamp}
        scrollToRef={scrollToRef}
      >
        <MonitorPortal>
          <FlagshipGrid />
          <CraftIndex />
        </MonitorPortal>
        <WallStage />
        <DeskStage />
        <MonitorFinale onBackToTop={() => scrollToRef.current("studio")} />
      </CameraRig>
      <RoomNav activeAct={activeAct} onSelectAct={(id) => scrollToRef.current(id)} />
    </>
  );
}
