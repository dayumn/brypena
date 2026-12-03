import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { StudioThemeProvider } from "@/components/studio/StudioThemeProvider";
import { MonitorPortal } from "@/components/studio/MonitorPortal";
import { CameraRig } from "@/components/studio/CameraRig";
import type { ActId } from "@/components/studio/RoomNav";

vi.mock("@paper-design/shaders-react", () => ({
  GodRays: () => <div data-testid="god-rays-stub" />,
}));

describe("MonitorPortal hero and non-blurry portal contract", () => {
  it("displays Engineer, Designer & AI positioning without Poet badge or retired jargon", () => {
    render(
      <StudioThemeProvider>
        <MonitorPortal>
          <div data-testid="work-slot">Work Showcase</div>
        </MonitorPortal>
      </StudioThemeProvider>
    );
    expect(screen.getByText(/Engineer, Designer & AI/i)).toBeInTheDocument();
    expect(document.body.textContent?.toLowerCase()).not.toContain("the orches" + "trator");
    expect(document.body.textContent).not.toMatch(/\bpoet\b/i);
    expect(screen.getByTestId("work-slot")).toBeInTheDocument();
  });

  it("keeps the work portal wrapper free of upscaling font/text raster transforms", () => {
    render(
      <StudioThemeProvider>
        <MonitorPortal>
          <div>Native Work</div>
        </MonitorPortal>
      </StudioThemeProvider>
    );
    const portal = screen.getByTestId("monitor-work-portal");
    expect(portal.getAttribute("data-render-mode")).toBe("native-clip-path");
  });

  it("mounts GodRays ambient layer only in darkroom theme", () => {
    render(
      <StudioThemeProvider>
        <MonitorPortal>
          <div>Work</div>
        </MonitorPortal>
      </StudioThemeProvider>
    );
    expect(screen.queryByTestId("god-rays-stub")).not.toBeInTheDocument();
    fireEvent.keyDown(window, { key: "l" });
    expect(screen.getByTestId("god-rays-stub")).toBeInTheDocument();
  });
});

describe("CameraRig spatial scroll orchestrator", () => {
  it("renders children and binds scrollToRef for studio acts", () => {
    const scrollToRef = createRef<(id: ActId) => void>() as React.MutableRefObject<
      (id: ActId) => void
    >;
    scrollToRef.current = () => {};

    const onActChange = vi.fn();
    const onCompactLampChange = vi.fn();
    const scrollIntoViewMock = vi.fn();

    const originalMatchMedia = window.matchMedia;
    const originalResizeObserver = globalThis.ResizeObserver;

    class MockResizeObserver {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    }
    vi.stubGlobal("ResizeObserver", MockResizeObserver);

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
      render(
        <CameraRig
          onActChange={onActChange}
          onCompactLampChange={onCompactLampChange}
          scrollToRef={scrollToRef}
        >
          <section id="act-studio">Studio</section>
          <section id="act-work">Work</section>
          <section id="act-wall">Wall</section>
          <section id="act-desk">Desk</section>
          <section id="act-story">Story</section>
        </CameraRig>
      );

      const deskEl = document.getElementById("act-desk");
      expect(deskEl).toBeInTheDocument();
      if (deskEl) {
        deskEl.scrollIntoView = scrollIntoViewMock;
      }

      scrollToRef.current("desk");
      expect(scrollIntoViewMock).toHaveBeenCalledTimes(1);
    } finally {
      window.matchMedia = originalMatchMedia;
      vi.stubGlobal("ResizeObserver", originalResizeObserver);
    }
  });
});
