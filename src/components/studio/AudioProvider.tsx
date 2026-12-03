"use client";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import type { CassetteTrack } from "@/data/types";

interface AudioContextValue {
  muted: boolean;
  toggleMute: () => void;
  activeTrackId: string | null;
  isPlaying: boolean;
  toggleTrack: (track: CassetteTrack) => void;
  playFoley: (kind: "lamp" | "paper" | "cassette") => void;
}

const StudioAudioContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [muted, setMuted] = useState(false);
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const webAudioRef = useRef<AudioContext | null>(null);

  const ensureWebAudio = useCallback(() => {
    if (typeof window === "undefined") return null;
    const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!webAudioRef.current) webAudioRef.current = new AudioCtor();
    if (webAudioRef.current.state === "suspended") void webAudioRef.current.resume();
    return webAudioRef.current;
  }, []);

  const playFoley = useCallback(
    (kind: "lamp" | "paper" | "cassette") => {
      if (muted) return;
      const ctx = ensureWebAudio();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      osc.type = kind === "paper" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(kind === "lamp" ? 520 : kind === "cassette" ? 210 : 340, now);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    },
    [ensureWebAudio, muted]
  );

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (audioElRef.current) audioElRef.current.muted = next;
      return next;
    });
  }, []);

  const toggleTrack = useCallback(
    (track: CassetteTrack) => {
      playFoley("cassette");
      if (activeTrackId === track.id && isPlaying) {
        audioElRef.current?.pause();
        setIsPlaying(false);
        return;
      }
      setActiveTrackId(track.id);
      setIsPlaying(true);
      if (typeof window === "undefined") return;
      if (!track.audioSrc) {
        audioElRef.current?.pause();
        return;
      }
      if (!audioElRef.current) audioElRef.current = new Audio();
      if (audioElRef.current.src !== new URL(track.audioSrc, window.location.origin).href) {
        audioElRef.current.src = track.audioSrc;
      }
      audioElRef.current.muted = muted;
      void audioElRef.current.play().catch(() => undefined);
    },
    [activeTrackId, isPlaying, muted, playFoley]
  );

  return (
    <StudioAudioContext.Provider value={{ muted, toggleMute, activeTrackId, isPlaying, toggleTrack, playFoley }}>
      {children}
    </StudioAudioContext.Provider>
  );
}

export function useStudioAudio(): AudioContextValue {
  const ctx = useContext(StudioAudioContext);
  if (!ctx) throw new Error("useStudioAudio must be used inside AudioProvider");
  return ctx;
}
