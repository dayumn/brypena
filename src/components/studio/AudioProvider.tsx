"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { CassetteTrack } from "@/data/types";

export type StudioFoleyKind =
  | "lamp"
  | "paper"
  | "cassette"
  | "tick"
  | "open"
  | "close"
  | "copy"
  | "switch";

interface AudioContextValue {
  muted: boolean;
  toggleMute: () => void;
  activeTrackId: string | null;
  isPlaying: boolean;
  toggleTrack: (track: CassetteTrack) => void;
  playFoley: (kind: StudioFoleyKind) => void;
}

const SOUND_MUTE_STORAGE_KEY = "studio-sound-muted";
const StudioAudioContext = createContext<AudioContextValue | null>(null);

/**
 * Mute preference lives in localStorage, so it is exposed as a tiny external
 * store via useSyncExternalStore instead of being read in an effect. This keeps
 * SSR output stable (server snapshot is `false`) and avoids a setState-in-effect
 * cascade on hydration.
 */
function readStoredMute(): boolean {
  try {
    return window.localStorage.getItem(SOUND_MUTE_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function readServerStoredMute(): boolean {
  return false;
}

const muteListeners = new Set<() => void>();

function subscribeMute(listener: () => void): () => void {
  muteListeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === SOUND_MUTE_STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    muteListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function notifyMuteChanged(): void {
  muteListeners.forEach((listener) => listener());
}

const NOOP_AUDIO_VALUE: AudioContextValue = {
  muted: false,
  toggleMute: () => {},
  activeTrackId: null,
  isPlaying: false,
  toggleTrack: () => {},
  playFoley: () => {},
};

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const muted = useSyncExternalStore(subscribeMute, readStoredMute, readServerStoredMute);
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const webAudioRef = useRef<AudioContext | null>(null);
  const lastTriggerRef = useRef<Map<StudioFoleyKind, number>>(new Map());

  const ensureWebAudio = useCallback(() => {
    if (typeof window === "undefined") return null;
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!webAudioRef.current) webAudioRef.current = new AudioCtor();
    return webAudioRef.current;
  }, []);

  const triggerSound = useCallback(
    (kind: StudioFoleyKind) => {
      const ctx = ensureWebAudio();
      if (!ctx) return;

      const nowMs = performance.now();
      const prevMs = lastTriggerRef.current.get(kind) ?? 0;
      if (nowMs - prevMs < 35) return;
      lastTriggerRef.current.set(kind, nowMs);

      const schedule = () => {
        const now = ctx.currentTime;
        // Subtle ±4% organic pitch variation keeps repeated clicks alive without fatigue
        const pitchVar = 0.96 + Math.random() * 0.08;

        const triggerTone = (
          offset: number,
          durationSec: number,
          freqStart: number,
          freqEnd: number,
          peakGain: number,
          type: OscillatorType = "sine"
        ) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freqStart * pitchVar, now + offset);
          osc.frequency.exponentialRampToValueAtTime(
            Math.max(20, freqEnd * pitchVar),
            now + offset + durationSec
          );
          gain.gain.setValueAtTime(0.0001, now + offset);
          gain.gain.exponentialRampToValueAtTime(
            peakGain,
            now + offset + Math.min(0.004, durationSec * 0.25)
          );
          gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + durationSec);

          osc.connect(gain).connect(ctx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + durationSec + 0.005);
        };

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
          filter.frequency.setValueAtTime(frequency * pitchVar, now + offset);
          filter.Q.setValueAtTime(q, now + offset);

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.0001, now + offset);
          gain.gain.exponentialRampToValueAtTime(
            peakGain,
            now + offset + Math.min(0.004, durationSec * 0.25)
          );
          gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + durationSec);

          source.connect(filter).connect(gain).connect(ctx.destination);
          source.start(now + offset);
          source.stop(now + offset + durationSec + 0.005);
        };

        switch (kind) {
          case "lamp":
            // Crisp two-stage brass pull-chain switch click-clack
            triggerNoiseBurst(0, 0.016, "bandpass", 2650, 1.9, 0.24);
            triggerTone(0, 0.022, 420, 140, 0.14, "triangle");
            triggerTone(0.026, 0.036, 260, 74, 0.19, "sine");
            triggerNoiseBurst(0.024, 0.024, "bandpass", 1150, 1.4, 0.16);
            break;
          case "paper":
            // Soft cotton-paper brush
            triggerNoiseBurst(0, 0.055, "bandpass", 1400, 0.9, 0.03);
            break;
          case "cassette":
            // Tactile cassette plastic latch click
            triggerTone(0, 0.03, 180, 52, 0.048);
            triggerNoiseBurst(0, 0.028, "bandpass", 420, 1.4, 0.045);
            triggerNoiseBurst(0.012, 0.014, "highpass", 1800, 0.7, 0.02);
            break;
          case "tick":
            // Soft weighted mechanical keycap tap
            triggerTone(0, 0.024, 240, 72, 0.05);
            triggerNoiseBurst(0, 0.007, "bandpass", 2200, 2.2, 0.018);
            break;
          case "open":
            // Warm rising harmonic breath (overlay/palette open)
            triggerTone(0, 0.052, 300, 430, 0.04);
            break;
          case "close":
            // Warm falling dismissal breath (overlay/palette close)
            triggerTone(0, 0.048, 370, 235, 0.038);
            break;
          case "copy":
            // Delicate double confirmation harmonic tap
            triggerTone(0, 0.028, 520, 540, 0.042);
            triggerTone(0.032, 0.036, 680, 700, 0.045);
            break;
          case "switch":
            // Architectural wood/ceramic detent
            triggerTone(0, 0.034, 175, 58, 0.055);
            triggerNoiseBurst(0, 0.012, "bandpass", 1100, 1.4, 0.024);
            break;
        }
      };

      if (ctx.state === "suspended") {
        void ctx.resume().then(schedule).catch(() => undefined);
      } else {
        schedule();
      }
    },
    [ensureWebAudio]
  );

  const playFoley = useCallback(
    (kind: StudioFoleyKind) => {
      if (muted) return;
      triggerSound(kind);
    },
    [muted, triggerSound]
  );

  const toggleMute = useCallback(() => {
    const next = !muted;
    try {
      window.localStorage.setItem(SOUND_MUTE_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage restrictions
    }
    if (audioElRef.current) audioElRef.current.muted = next;
    if (!next) {
      triggerSound("tick");
    }
    notifyMuteChanged();
  }, [muted, triggerSound]);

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
    <StudioAudioContext.Provider
      value={{ muted, toggleMute, activeTrackId, isPlaying, toggleTrack, playFoley }}
    >
      {children}
    </StudioAudioContext.Provider>
  );
}

export function useStudioAudio(): AudioContextValue {
  const ctx = useContext(StudioAudioContext);
  if (!ctx) throw new Error("useStudioAudio must be used inside AudioProvider");
  return ctx;
}

/** Non-throwing hook for shared UI primitives that may also mount inside isolated unit tests. */
export function useOptionalStudioAudio(): AudioContextValue {
  return useContext(StudioAudioContext) ?? NOOP_AUDIO_VALUE;
}
