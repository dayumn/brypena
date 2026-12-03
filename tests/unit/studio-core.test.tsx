import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StudioThemeProvider, useStudioTheme } from "@/components/studio/StudioThemeProvider";
import { StudioLamp } from "@/components/studio/StudioLamp";
import { BootSequence } from "@/components/studio/BootSequence";
import { AudioProvider, useStudioAudio } from "@/components/studio/AudioProvider";
import { RoomNav } from "@/components/studio/RoomNav";

function ThemeProbe() {
  const { theme } = useStudioTheme();
  return <span data-testid="theme-probe">{theme}</span>;
}

function AudioProbe() {
  const { isPlaying, activeTrackId, toggleTrack } = useStudioAudio();
  return (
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
    const btn = screen.getByRole("button");
    expect(btn).toHaveTextContent("idle");
    fireEvent.click(btn);
    expect(btn).toHaveTextContent("playing:t1");
    fireEvent.click(btn);
    expect(btn).toHaveTextContent("idle");
  });

  it("routes RoomNav clicks to the requested studio act", () => {
    const onSelect = vi.fn();
    render(<RoomNav activeAct="work" onSelectAct={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Desk" }));
    expect(onSelect).toHaveBeenCalledWith("desk");
  });
});
