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
      const now = ctx.currentTime;

      const triggerNoiseBurst = (
        offset: number,
        durationSec: number,
        filterType: BiquadFilterType,
        frequency: number,
        q: number,
        peakGain: number
      ) => {
        const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
        const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let prev = 0;
        for (let i = 0; i < sampleCount; i++) {
          const white = Math.random() * 2 - 1;
          prev = (prev + 0.04 * white) / 1.04;
          const env = Math.sin((i / sampleCount) * Math.PI);
          data[i] = (white * 0.65 + prev * 1.4) * env;
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = filterType;
        filter.frequency.setValueAtTime(frequency, now + offset);
        filter.Q.setValueAtTime(q, now + offset);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(peakGain, now + offset + Math.min(0.004, durationSec * 0.25));
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + durationSec);

        source.connect(filter).connect(gain).connect(ctx.destination);
        source.start(now + offset);
        source.stop(now + offset + durationSec + 0.005);
      };

      if (kind === "lamp") {
        // Two-stage brass pull-chain switch click
        triggerNoiseBurst(0, 0.018, "bandpass", 2600, 1.8, 0.055);
        triggerNoiseBurst(0.022, 0.02, "bandpass", 920, 1.2, 0.04);
      } else if (kind === "paper") {
        // Soft cotton-paper brush
        triggerNoiseBurst(0, 0.055, "bandpass", 1400, 0.9, 0.03);
      } else {
        // Tactile cassette plastic latch click
        triggerNoiseBurst(0, 0.028, "bandpass", 420, 1.4, 0.05);
        triggerNoiseBurst(0.012, 0.014, "highpass", 1800, 0.7, 0.022);
      }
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
