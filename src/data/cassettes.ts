import type { CassetteTrack } from "./types";

export const cassetteTracks: CassetteTrack[] = [
  {
    id: "cover-side-a",
    side: "A",
    title: "Side A · Acoustic Sketch",
    originalArtist: "Drop-in slot ready",
    note: "Add .mp3 or .m4a file under public/audio/ to activate full track playback.",
    audioSrc: null,
    durationLabel: "01:48",
  },
  {
    id: "cover-side-b",
    side: "B",
    title: "Side B · Late-Night Cover",
    originalArtist: "Drop-in slot ready",
    note: "Optional vocal/guitar cover slot for the messy desk.",
    audioSrc: null,
    durationLabel: "02:34",
  },
];
