import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StudioThemeProvider, useStudioTheme } from "@/components/studio/StudioThemeProvider";
import { StudioLamp } from "@/components/studio/StudioLamp";
import { BootSequence } from "@/components/studio/BootSequence";
import { BOOT_STORY_LINES, DesktopBootLoader } from "@/components/studio/DesktopBootLoader";
import { AudioProvider, useStudioAudio } from "@/components/studio/AudioProvider";
import { RoomNav } from "@/components/studio/RoomNav";
import { CommandPalette } from "@/components/studio/CommandPalette";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

function ThemeProbe() {
  const { theme } = useStudioTheme();
  return <span data-testid="theme-probe">{theme}</span>;
}

function AudioProbe() {
  const { isPlaying, activeTrackId, toggleTrack } = useStudioAudio();
  return (
    <div>
      <button
        type="button"
        onClick={() =>
          toggleTrack({
            id: "t1",
            side: "A",
            title: "Test",
            originalArtist: "Bry",
            note: "",
            audioSrc: null,
            durationLabel: "01:00",
          })
        }
      >
        {isPlaying ? `playing:${activeTrackId}` : "idle"}
      </button>
      <button
        type="button"
        onClick={() =>
          toggleTrack({
            id: "t-src",
            side: "A",
            title: "With Audio",
            originalArtist: "Bry",
            note: "",
            audioSrc: "/audio/sample.mp3",
            durationLabel: "01:30",
          })
        }
      >
        play-with-src
      </button>
    </div>
  );
}

describe("Studio Core: Lamp, BootSequence, AudioProvider, RoomNav", () => {
  beforeEach(() => {
    sessionStorage.clear();
    document.documentElement.setAttribute("data-theme", "daylight");
  });

  it("toggles daylight and darkroom via StudioLamp button and L keyboard shortcut", () => {
    render(
      <StudioThemeProvider>
        <AudioProvider>
          <StudioLamp compact={false} />
          <ThemeProbe />
        </AudioProvider>
      </StudioThemeProvider>
    );
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("daylight");
    fireEvent.keyDown(window, { key: "l" });
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("darkroom");
    expect(document.documentElement.getAttribute("data-theme")).toBe("darkroom");
    fireEvent.click(screen.getByRole("button", { name: /lamp/i }));
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("daylight");
  });

  it("bypasses BootSequence immediately when session flag exists or on click skip", () => {
    sessionStorage.setItem("bry_studio_booted", "1");
    const onDone = vi.fn();
    render(<BootSequence onComplete={onDone} />);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("boot-overlay")).not.toBeInTheDocument();
  });

  it("renders BootSequence overlay on first visit and dismisses on click skip", () => {
    const onDone = vi.fn();
    render(<BootSequence onComplete={onDone} />);
    const overlay = screen.getByTestId("boot-overlay");
    expect(overlay).toBeInTheDocument();
    expect(onDone).not.toHaveBeenCalled();
    fireEvent.click(overlay);
    expect(screen.queryByTestId("boot-overlay")).not.toBeInTheDocument();
    expect(sessionStorage.getItem("bry_studio_booted")).toBe("1");
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("starts audio strictly idle (no autoplay) and toggles only on user click", () => {
    render(
      <AudioProvider>
        <AudioProbe />
      </AudioProvider>
    );
    const btn = screen.getByRole("button", { name: "idle" });
    expect(btn).toHaveTextContent("idle");
    fireEvent.click(btn);
    expect(btn).toHaveTextContent("playing:t1");
    fireEvent.click(btn);
    expect(btn).toHaveTextContent("idle");
  });

  it("pauses active HTMLAudioElement when switching from a track with audioSrc to one with audioSrc null", () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    const audioInstances: { src: string; muted: boolean; play: typeof playMock; pause: typeof pauseMock }[] = [];
    const OriginalAudio = globalThis.Audio;

    class MockAudio {
      src = "";
      muted = false;
      play = playMock;
      pause = pauseMock;
      constructor() {
        audioInstances.push(this);
      }
    }
    vi.stubGlobal("Audio", MockAudio);

    try {
      render(
        <AudioProvider>
          <AudioProbe />
        </AudioProvider>
      );

      fireEvent.click(screen.getByRole("button", { name: "play-with-src" }));
      expect(playMock).toHaveBeenCalledTimes(1);
      expect(audioInstances[0]?.src).toBe("/audio/sample.mp3");

      fireEvent.click(screen.getByRole("button", { name: "playing:t-src" }));
      expect(pauseMock).toHaveBeenCalledTimes(1);
      expect(screen.getByRole("button", { name: "playing:t1" })).toBeInTheDocument();
    } finally {
      vi.stubGlobal("Audio", OriginalAudio);
    }
  });

  it("does not reset BootSequence timer when parent re-renders with a new inline onComplete", () => {
    vi.useFakeTimers();
    try {
      const firstCb = vi.fn();
      const secondCb = vi.fn();
      const { rerender } = render(<BootSequence onComplete={firstCb} />);

      act(() => {
        vi.advanceTimersByTime(600);
      });
      rerender(<BootSequence onComplete={secondCb} />);
      act(() => {
        vi.advanceTimersByTime(450);
      });

      expect(firstCb).not.toHaveBeenCalled();
      expect(secondCb).toHaveBeenCalledTimes(1);
      expect(screen.queryByTestId("boot-overlay")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("routes RoomNav clicks to the requested studio act", () => {
    const onSelect = vi.fn();
    render(<RoomNav activeAct="work" onSelectAct={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Desk" }));
    expect(onSelect).toHaveBeenCalledWith("desk");
  });

  it("captures Escape inside CommandPalette so sibling window Escape handlers do not fire", () => {
    const onClose = vi.fn();
    const siblingEsc = vi.fn();
    window.addEventListener("keydown", siblingEsc);

    try {
      render(
        <AudioProvider>
          <CommandPalette
            open
            onClose={onClose}
            onScrollToSection={() => {}}
            onEnterBeyond={() => {}}
            onToggleLamp={() => {}}
          />
        </AudioProvider>
      );

      fireEvent.keyDown(window, { key: "Escape" });
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(siblingEsc).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener("keydown", siblingEsc);
    }
  });

  it("renders iconless story-driven DesktopBootLoader matching transition copy, advances lines, and unmounts cleanly", async () => {
    vi.useFakeTimers();
    try {
      let resolvePreload!: () => void;
      let reportProgress: ((p: number) => void) | undefined;
      const preloadMock = vi.fn(
        (onProgress?: (p: number) => void) =>
          new Promise<void>((resolve) => {
            reportProgress = onProgress;
            resolvePreload = resolve;
          })
      );
      const onComplete = vi.fn();

      render(
        <DesktopBootLoader
          theme="daylight"
          preloadFn={preloadMock}
          minDisplayMs={200}
          maxWaitMs={1000}
          onComplete={onComplete}
        />
      );

      const loader = screen.getByTestId("desktop-boot-loader");
      expect(loader).toHaveAttribute("role", "progressbar");
      expect(loader.querySelector("svg")).toBeNull();
      expect(loader.textContent).not.toContain("SETTING UP");
      expect(loader.textContent).not.toContain("THE STUDIO.");
      expect(loader).toHaveTextContent(BOOT_STORY_LINES[0]);
      expect(loader.textContent).not.toContain("%");
      expect(onComplete).not.toHaveBeenCalled();

      await act(async () => {
        reportProgress?.(0.6);
        vi.advanceTimersByTime(220);
      });
      expect(loader).toHaveTextContent(BOOT_STORY_LINES[1]);
      expect(onComplete).not.toHaveBeenCalled();

      await act(async () => {
        resolvePreload();
        await Promise.resolve();
      });
      expect(loader).toHaveTextContent(BOOT_STORY_LINES[2]);

      await act(async () => {
        vi.advanceTimersByTime(500);
      });

      expect(onComplete).toHaveBeenCalledTimes(1);
      expect(screen.queryByTestId("desktop-boot-loader")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("bypasses DesktopBootLoader immediately when prefers-reduced-motion matches", () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      const onComplete = vi.fn();
      render(<DesktopBootLoader onComplete={onComplete} />);
      expect(onComplete).toHaveBeenCalledTimes(1);
      expect(screen.queryByTestId("desktop-boot-loader")).not.toBeInTheDocument();
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
