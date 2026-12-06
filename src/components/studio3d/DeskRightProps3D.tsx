"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { StudioTheme } from "@/components/studio/StudioThemeProvider";
import { useStudioCursor } from "@/components/studio/StudioCursor";
import type { StudioStoryBeatId } from "@/lib/studio-camera";
import type { StudioInspectTarget } from "./StudioObjectModal";

const clockFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Manila",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** Poem stack sits just above the desk, clear of the felt mat's right edge. */
const POETRY_REST_Y = 0.0002;
const POETRY_HOVER_Y = 0.008;
const POETRY_STORY_Y = 0.015;

function paintClockFace(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#161412";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#F0AC4E";
  ctx.font = '600 72px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(240, 172, 78, 0.45)";
  ctx.shadowBlur = 12;
  ctx.fillText(clockFormatter.format(new Date()), canvas.width / 2, canvas.height / 2 + 2);
  ctx.shadowBlur = 0;
}

function createPoetryDraftTexture(sheetIdx: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 440;
  canvas.height = 580;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#F3ECDD";
    ctx.fillRect(0, 0, 440, 580);

    // Faint notebook rule lines
    ctx.strokeStyle = "rgba(116, 101, 84, 0.14)";
    ctx.lineWidth = 1;
    for (let y = 70; y < 540; y += 34) {
      ctx.beginPath();
      ctx.moveTo(28, y);
      ctx.lineTo(412, y);
      ctx.stroke();
    }

    ctx.fillStyle = "#24211E";
    ctx.font = 'italic 20px "Playwrite DE Grund", cursive, sans-serif';
    if (sheetIdx === 0) {
      const lines = [
        "in the stillness of the shore",
        "lies a reflection i cannot",
        "look away from,",
        "",
        "i confused stillness with peace",
        "until you became the",
        "biggest ripple.",
        "",
        "has been in front of me",
        "all along.",
      ];
      lines.forEach((line, i) => ctx.fillText(line, 40, 96 + i * 36));
    } else {
      const lines = [
        "love.",
        "",
        "you arrived into my life",
        "like dawn,",
        "gentle but certain—",
        "a dawn that never fails",
        "to return.",
      ];
      lines.forEach((line, i) => ctx.fillText(line, 40, 104 + i * 44));
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createBookSpineTexture(title: string, bg: string, fg = "#F2ECE2"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 96);
    ctx.fillStyle = fg;
    const size = title.length > 12 ? 26 : 34;
    ctx.font = `600 ${size}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, 256, 48);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBookCoverTexture(title: string, bg: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 680);
    ctx.strokeStyle = "rgba(242, 236, 226, 0.25)";
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, 440, 608);

    ctx.fillStyle = "#F2ECE2";
    ctx.font = '500 54px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, 256, 290);

    ctx.fillStyle = "rgba(242, 236, 226, 0.65)";
    ctx.font = '500 18px "IBM Plex Mono", monospace';
    ctx.fillText("BRYANT PEÑA", 256, 360);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCassetteWindowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 240;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#221F1C";
    ctx.fillRect(0, 0, 400, 240);
    ctx.fillStyle = "#E8DFD1";
    ctx.fillRect(24, 24, 352, 86);
    ctx.fillStyle = "#C26D3A";
    ctx.fillRect(24, 24, 352, 18);
    ctx.fillStyle = "#171614";
    ctx.font = '600 22px "IBM Plex Mono", monospace';
    ctx.fillText("SIDE A · ACOUSTIC", 40, 78);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCalendarTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 300;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FAF8F4";
    ctx.fillRect(0, 0, 256, 300);
    ctx.fillStyle = "#9E5225";
    ctx.fillRect(0, 0, 256, 56);
    ctx.fillStyle = "#FAF8F4";
    ctx.font = '700 24px "IBM Plex Mono", monospace';
    ctx.textAlign = "center";
    ctx.fillText("DEC 2026", 128, 36);

    ctx.fillStyle = "#4A453E";
    ctx.font = '500 16px "IBM Plex Mono", monospace';
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 7; c++) {
        const day = r * 7 + c + 1;
        if (day <= 31) {
          ctx.fillText(String(day), 28 + c * 33, 94 + r * 38);
        }
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function DeskRightProps3D({
  theme = "daylight",
  isAudioPlaying,
  activeStoryBeat,
  onInspect,
}: {
  theme?: StudioTheme;
  isAudioPlaying: boolean;
  activeStoryBeat?: StudioStoryBeatId | null;
  onInspect: (target: StudioInspectTarget) => void;
}) {
  const { setCursorLabel } = useStudioCursor();
  const [hoveredBookId, setHoveredBookId] = useState<string | null>(null);
  const [poetryHovered, setPoetryHovered] = useState(false);

  const booksGroupRef = useRef<THREE.Group>(null);
  const bookSasRef = useRef<THREE.Group>(null);
  const bookFoodRef = useRef<THREE.Group>(null);
  const bookUnderstandRef = useRef<THREE.Group>(null);
  const bookAlignmentRef = useRef<THREE.Group>(null);
  const poetryGroupRef = useRef<THREE.Group>(null);
  const poetrySpotLightRef = useRef<THREE.PointLight>(null);
  const leftSpoolRef = useRef<THREE.Mesh>(null);
  const rightSpoolRef = useRef<THREE.Mesh>(null);
  const clockMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const coasterMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const poetryTex0 = useMemo(() => createPoetryDraftTexture(0), []);
  const poetryTex1 = useMemo(() => createPoetryDraftTexture(1), []);
  const alignmentCoverTex = useMemo(() => createBookCoverTexture("alignment", "#8C4D2A"), []);
  const alignmentSpineTex = useMemo(() => createBookSpineTexture("alignment", "#8C4D2A"), []);
  const understandSpineTex = useMemo(() => createBookSpineTexture("UNDERSTAND", "#3A4B42"), []);
  const foodSpineTex = useMemo(() => createBookSpineTexture("FOOD & MEMORY", "#5E5448"), []);
  const fieldSpineTex = useMemo(() => createBookSpineTexture("FIELD REFLECTIONS", "#484440"), []);
  const cassetteLabelTex = useMemo(() => createCassetteWindowTexture(), []);
  const calendarTex = useMemo(() => createCalendarTexture(), []);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 104;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    const redraw = () => {
      paintClockFace(canvas);
      texture.needsUpdate = true;
    };
    redraw();

    if (clockMatRef.current) {
      clockMatRef.current.map = texture;
      clockMatRef.current.needsUpdate = true;
    }

    const id = window.setInterval(redraw, 15_000);
    return () => {
      window.clearInterval(id);
      texture.dispose();
    };
  }, []);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#B88F62";
      ctx.fillRect(0, 0, 256, 256);

      // Cork grain, then a quiet debossed ring instead of a personal signature.
      let seed = 0x9e3779b9;
      const rand = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      for (let i = 0; i < 1400; i++) {
        const x = rand() * 256;
        const y = rand() * 256;
        const shade = 0.05 + rand() * 0.1;
        ctx.fillStyle = `rgba(58, 36, 18, ${shade.toFixed(3)})`;
        ctx.fillRect(x, y, 1 + rand() * 2, 1 + rand() * 2);
      }

      ctx.strokeStyle = "rgba(78, 50, 27, 0.38)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(128, 128, 84, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 232, 200, 0.2)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(128, 130, 80, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "rgba(78, 50, 27, 0.28)";
      ctx.beginPath();
      ctx.arc(128, 128, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    texture.needsUpdate = true;

    if (coasterMatRef.current) {
      coasterMatRef.current.map = texture;
      coasterMatRef.current.needsUpdate = true;
    }

    return () => {
      texture.dispose();
    };
  }, []);

  useEffect(() => {
    return () => {
      poetryTex0.dispose();
      poetryTex1.dispose();
      alignmentCoverTex.dispose();
      alignmentSpineTex.dispose();
      understandSpineTex.dispose();
      foodSpineTex.dispose();
      fieldSpineTex.dispose();
      cassetteLabelTex.dispose();
      calendarTex.dispose();
    };
  }, [
    poetryTex0,
    poetryTex1,
    alignmentCoverTex,
    alignmentSpineTex,
    understandSpineTex,
    foodSpineTex,
    fieldSpineTex,
    cassetteLabelTex,
    calendarTex,
  ]);

  useFrame((_, delta) => {
    const k = 1 - Math.exp(-10 * delta);
    const bookAnim: [THREE.Group | null, string, number][] = [
      [bookSasRef.current, "sas-1-raws", 0.042],
      [bookFoodRef.current, "anth-150-anthology", 0.026],
      [bookUnderstandRef.current, "pubhtml5-ldoe", 0.011],
      [bookAlignmentRef.current, "pubhtml5-pden", -0.004],
    ];
    for (const [grp, id, baseZ] of bookAnim) {
      if (!grp) continue;
      const isHover = hoveredBookId === id;
      const targetZ = isHover ? baseZ + 0.009 : baseZ;
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, targetZ, k);
      const s = THREE.MathUtils.lerp(grp.scale.x, isHover ? 1.02 : 1, k);
      grp.scale.setScalar(s);
    }
    if (poetryGroupRef.current) {
      const targetY =
        activeStoryBeat === "desk-poetry-intro" || activeStoryBeat === "desk-poetry"
          ? POETRY_STORY_Y
          : poetryHovered
            ? POETRY_HOVER_Y
            : POETRY_REST_Y;
      poetryGroupRef.current.position.y = THREE.MathUtils.lerp(
        poetryGroupRef.current.position.y,
        targetY,
        1 - Math.exp(-10 * delta)
      );
    }
    if (poetrySpotLightRef.current) {
      const targetIntensity =
        theme === "darkroom" && (activeStoryBeat === "desk-poetry" || poetryHovered) ? 0.18 : 0;
      poetrySpotLightRef.current.intensity = THREE.MathUtils.lerp(
        poetrySpotLightRef.current.intensity,
        targetIntensity,
        1 - Math.exp(-7 * delta)
      );
    }
    if (isAudioPlaying) {
      if (leftSpoolRef.current) leftSpoolRef.current.rotation.y -= delta * 2.6;
      if (rightSpoolRef.current) rightSpoolRef.current.rotation.y -= delta * 2.6;
    }
  });

  return (
    <group>
      {/* 1. Warm Retro Digital Clock */}
      <group position={[0.42, 0, -0.22]} rotation={[0, -0.14, 0]}>
        {/* Brass wire cradle legs */}
        <mesh position={[-0.042, 0.006, 0]} castShadow>
          <cylinderGeometry args={[0.0018, 0.0018, 0.014, 8]} />
          <meshStandardMaterial color="#C89B5B" roughness={0.25} metalness={0.85} />
        </mesh>
        <mesh position={[0.042, 0.006, 0]} castShadow>
          <cylinderGeometry args={[0.0018, 0.0018, 0.014, 8]} />
          <meshStandardMaterial color="#C89B5B" roughness={0.25} metalness={0.85} />
        </mesh>
        <RoundedBox args={[0.125, 0.056, 0.042]} radius={0.006} smoothness={3} position={[0, 0.036, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#D9A84E" roughness={0.42} />
        </RoundedBox>
        <mesh position={[0, 0.036, 0.0215]}>
          <planeGeometry args={[0.104, 0.038]} />
          <meshBasicMaterial ref={clockMatRef} toneMapped={false} />
        </mesh>
      </group>

      {/* 2. 4-Book Linen Stack — each book independently hoverable & directly clickable */}
      <group ref={booksGroupRef} position={[0.63, 0, -0.22]}>
        {/* Bottom: Collected Field Reflections (viewable PDF) */}
        <group
          ref={bookSasRef}
          position={[-0.012, 0.011, 0.042]}
          rotation={[0, -0.09, 0]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredBookId("sas-1-raws");
            setCursorLabel("PDF · FIELD REFLECTIONS");
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredBookId((cur) => (cur === "sas-1-raws" ? null : cur));
            setCursorLabel(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            onInspect({ kind: "books", bookId: "sas-1-raws" });
          }}
        >
          <RoundedBox args={[0.155, 0.022, 0.21]} radius={0.003} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#484440" roughness={0.82} />
          </RoundedBox>
          <mesh position={[0.005, 0, 0]}>
            <boxGeometry args={[0.146, 0.016, 0.202]} />
            <meshStandardMaterial color="#EDE5D7" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0, 0.1055]}>
            <planeGeometry args={[0.132, 0.017]} />
            <meshStandardMaterial map={fieldSpineTex} roughness={0.78} />
          </mesh>
        </group>

        {/* Second: Food & Memory Anthology (viewable PDF) */}
        <group
          ref={bookFoodRef}
          position={[0.008, 0.032, 0.026]}
          rotation={[0, 0.08, 0]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredBookId("anth-150-anthology");
            setCursorLabel("PDF · FOOD & MEMORY");
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredBookId((cur) => (cur === "anth-150-anthology" ? null : cur));
            setCursorLabel(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            onInspect({ kind: "books", bookId: "anth-150-anthology" });
          }}
        >
          <RoundedBox args={[0.15, 0.02, 0.205]} radius={0.003} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#5E5448" roughness={0.82} />
          </RoundedBox>
          <mesh position={[0.005, 0, 0]}>
            <boxGeometry args={[0.142, 0.015, 0.197]} />
            <meshStandardMaterial color="#EDE5D7" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0, 0.103]}>
            <planeGeometry args={[0.13, 0.016]} />
            <meshStandardMaterial map={foodSpineTex} roughness={0.78} />
          </mesh>
        </group>

        {/* Third: UNDERSTAND (PubHTML5 flipbook) */}
        <group
          ref={bookUnderstandRef}
          position={[-0.006, 0.052, 0.011]}
          rotation={[0, -0.04, 0]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredBookId("pubhtml5-ldoe");
            setCursorLabel("BOOK · UNDERSTAND");
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredBookId((cur) => (cur === "pubhtml5-ldoe" ? null : cur));
            setCursorLabel(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            onInspect({ kind: "books", bookId: "pubhtml5-ldoe" });
          }}
        >
          <RoundedBox args={[0.148, 0.02, 0.202]} radius={0.003} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#3A4B42" roughness={0.78} />
          </RoundedBox>
          <mesh position={[0, 0, 0.1015]}>
            <planeGeometry args={[0.128, 0.016]} />
            <meshStandardMaterial map={understandSpineTex} roughness={0.75} />
          </mesh>
        </group>

        {/* Top: alignment (PubHTML5 flipbook) */}
        <group
          ref={bookAlignmentRef}
          position={[0.004, 0.072, -0.004]}
          rotation={[0, 0.09, 0]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredBookId("pubhtml5-pden");
            setCursorLabel("BOOK · ALIGNMENT");
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredBookId((cur) => (cur === "pubhtml5-pden" ? null : cur));
            setCursorLabel(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            onInspect({ kind: "books", bookId: "pubhtml5-pden" });
          }}
        >
          <RoundedBox args={[0.146, 0.02, 0.198]} radius={0.003} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#8C4D2A" roughness={0.76} />
          </RoundedBox>
          <mesh position={[0, 0.0103, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.142, 0.194]} />
            <meshStandardMaterial map={alignmentCoverTex} roughness={0.72} />
          </mesh>
          <mesh position={[0, 0, 0.0995]}>
            <planeGeometry args={[0.128, 0.016]} />
            <meshStandardMaterial map={alignmentSpineTex} roughness={0.72} />
          </mesh>
        </group>
      </group>

      {/* 3. Fanned Poetry Draft Sheets + Fountain Pen (Interactive) */}
      <group
        ref={poetryGroupRef}
        position={[0.47, POETRY_REST_Y, 0.16]}
        rotation={[0, -0.08, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPoetryHovered(true);
          setCursorLabel("POETRY DRAFTS");
        }}
        onPointerOut={() => {
          setPoetryHovered(false);
          setCursorLabel(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onInspect({ kind: "poetry" });
        }}
      >
        <pointLight
          ref={poetrySpotLightRef}
          position={[0.0, 0.24, 0.06]}
          color="#FFF2DC"
          intensity={0}
          distance={0.75}
          decay={2}
        />
        <mesh position={[-0.012, 0.0007, 0.008]} rotation={[0, -0.14, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.148, 0.0014, 0.198]} />
          <meshStandardMaterial color="#EADFCF" roughness={0.9} />
        </mesh>
        <mesh position={[0.008, 0.0021, -0.004]} rotation={[0, 0.09, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.148, 0.0014, 0.198]} />
          <meshStandardMaterial color="#EFE6D7" roughness={0.9} />
        </mesh>
        <mesh position={[0.008, 0.0029, -0.004]} rotation={[-Math.PI / 2, 0, 0.09]}>
          <planeGeometry args={[0.146, 0.196]} />
          <meshStandardMaterial map={poetryTex1} roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.0036, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.148, 0.0016, 0.198]} />
          <meshStandardMaterial color="#F3ECDD" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.0045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.146, 0.196]} />
          <meshStandardMaterial map={poetryTex0} roughness={0.88} />
        </mesh>

        {/* Fountain Pen */}
        <group position={[0.042, 0.0089, 0.032]} rotation={[0, 0.48, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.0044, 0.004, 0.125, 14]} />
            <meshStandardMaterial color="#1E1C1A" roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.068, 0]}>
            <coneGeometry args={[0.004, 0.016, 12]} />
            <meshStandardMaterial color="#D4A65E" roughness={0.22} metalness={0.9} />
          </mesh>
        </group>
      </group>

      {/* 4. Smoked-Acrylic 3D Cassette Deck with Live Spinning Spools (tucked cleanly aside) */}
      <group
        position={[0.73, 0, 0.04]}
        rotation={[0, -0.34, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setCursorLabel("CASSETTE DECK");
        }}
        onPointerOut={() => setCursorLabel(null)}
        onClick={(e) => {
          e.stopPropagation();
          onInspect({ kind: "cassette" });
        }}
      >
        <RoundedBox args={[0.125, 0.025, 0.082]} radius={0.004} smoothness={3} position={[0, 0.0125, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#1C1A18" roughness={0.28} metalness={0.2} transparent opacity={0.88} />
        </RoundedBox>
        <mesh position={[0, 0.0254, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.106, 0.064]} />
          <meshStandardMaterial map={cassetteLabelTex} roughness={0.45} />
        </mesh>
        <mesh ref={leftSpoolRef} position={[-0.024, 0.027, 0.008]} castShadow>
          <cylinderGeometry args={[0.011, 0.011, 0.004, 12]} />
          <meshStandardMaterial color="#D98852" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh ref={rightSpoolRef} position={[0.024, 0.027, 0.008]} castShadow>
          <cylinderGeometry args={[0.011, 0.011, 0.004, 12]} />
          <meshStandardMaterial color="#D98852" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0.044, 0.026, -0.024]}>
          <sphereGeometry args={[0.0024, 10, 10]} />
          <meshStandardMaterial
            color={isAudioPlaying ? "#E59C68" : "#4E4740"}
            emissive="#E59C68"
            emissiveIntensity={isAudioPlaying ? 2.0 : 0.05}
          />
        </mesh>
      </group>

      {/* 5. Signed Cork Coaster */}
      <group position={[0.44, 0, -0.02]}>
        <mesh position={[0, 0.002, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.09, 0.004, 0.09]} />
          <meshStandardMaterial color="#9E764E" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.0043, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.088, 0.088]} />
          <meshStandardMaterial ref={coasterMatRef} roughness={0.86} />
        </mesh>
      </group>

      {/* 6. Standing Desk Calendar */}
      <group position={[0.79, 0, -0.11]} rotation={[0, -0.32, 0]}>
        <mesh position={[0, 0.042, 0.012]} rotation={[-0.22, 0, 0]} castShadow>
          <boxGeometry args={[0.068, 0.082, 0.003]} />
          <meshStandardMaterial color="#FAF8F4" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.042, 0.0145]} rotation={[-0.22, 0, 0]}>
          <planeGeometry args={[0.064, 0.078]} />
          <meshStandardMaterial map={calendarTex} roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.042, -0.012]} rotation={[0.22, 0, 0]} castShadow>
          <boxGeometry args={[0.068, 0.082, 0.003]} />
          <meshStandardMaterial color="#D8CFC2" roughness={0.84} />
        </mesh>
      </group>

      {/* 7. Mini Potted Bonsai Framing Far-Right Corner */}
      <group position={[0.8, 0, -0.24]}>
        <RoundedBox args={[0.088, 0.034, 0.068]} radius={0.004} smoothness={2} position={[0, 0.017, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#3A3632" roughness={0.75} />
        </RoundedBox>
        <mesh position={[0, 0.056, 0]} rotation={[0, 0, 0.24]} castShadow>
          <cylinderGeometry args={[0.006, 0.01, 0.054, 10]} />
          <meshStandardMaterial color="#594230" roughness={0.9} />
        </mesh>
        {[
          [-0.016, 0.084, 0.005, 0.022],
          [0.016, 0.094, -0.004, 0.024],
          [0.0, 0.104, 0.006, 0.019],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} scale={[1.3, 0.65, 1.1]} castShadow>
            <sphereGeometry args={[r, 12, 10]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#466B47" : "#567E56"} roughness={0.72} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
