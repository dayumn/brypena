"use client";

import { cassetteTracks } from "@/data/cassettes";
import { useStudioAudio } from "@/components/studio/AudioProvider";
import { RivePropSlot } from "@/components/studio/RivePropSlot";

export function CassettePlayer() {
  const { activeTrackId, isPlaying, toggleTrack } = useStudioAudio();

  return (
    <div className="material-acrylic p-5 text-[#F2ECE2]">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[#ABA397]">
          Smoked Cassette · Song Covers
        </span>
        <RivePropSlot
          fallback={
            <div aria-hidden="true" className="flex gap-3">
              <span
                className={`inline-block h-4 w-4 rounded-full border-2 border-dashed border-[#D98852] ${
                  isPlaying ? "animate-spin motion-reduce:animate-none" : ""
                }`}
              />
              <span
                className={`inline-block h-4 w-4 rounded-full border-2 border-dashed border-[#D98852] ${
                  isPlaying ? "animate-spin motion-reduce:animate-none" : ""
                }`}
              />
            </div>
          }
        />
      </div>
      <div className="mt-3 space-y-2">
        {cassetteTracks.map((track) => {
          const active = activeTrackId === track.id && isPlaying;
          return (
            <button
              key={track.id}
              type="button"
              aria-pressed={active}
              onClick={() => toggleTrack(track)}
              className="flex w-full items-center justify-between rounded border border-[#F2ECE2]/10 bg-[#11100F]/45 px-3 py-2 text-left text-xs transition hover:border-[#D98852]"
            >
              <span>
                <strong className="font-mono-archival text-[#E59C68]">[{track.side}]</strong>{" "}
                {track.title}
              </span>
              <span className="font-mono-archival text-[10px] text-[#ABA397]">
                {active ? "Playing ■" : `Play (${track.durationLabel})`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
