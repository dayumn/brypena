import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/components/studio/AudioProvider";
import { DeskStage } from "@/components/desk/DeskStage";

describe("Act 3 Two-Sided Desk: Resume, Concrete Poetry, Lazy PubHTML5 & Cassettes", () => {
  it("renders employer-redacted PrintedResumeSheet with Download PDF link", () => {
    render(
      <AudioProvider>
        <DeskStage />
      </AudioProvider>
    );
    expect(screen.getByText(/Justin Dayne Bryant Lunar Peña/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Download PDF/i })).toHaveAttribute(
      "href",
      "/bryant-pena-resume.pdf"
    );
    const redacted = ["ten " + "x", "fin" + "hawa", "1." + "632"];
    const text = (document.body.textContent || "").toLowerCase();
    for (const term of redacted) {
      expect(text).not.toContain(term);
    }
  });

  it("loads zero PubHTML5 iframes upfront, mounts lazily on book click, and unmounts completely on Esc", () => {
    render(
      <AudioProvider>
        <DeskStage />
      </AudioProvider>
    );
    expect(document.querySelector('iframe[src*="pubhtml5"]')).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /Anthology I \(PDEN\)/i }));
    const frame = document.querySelector('iframe[src*="online.pubhtml5.com/yinjr/pden"]');
    expect(frame).not.toBeNull();
    expect(screen.getByRole("link", { name: /Open on PubHTML5/i })).toHaveAttribute(
      "href",
      "https://pubhtml5.com/yinjr/pden/"
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(document.querySelector('iframe[src*="pubhtml5"]')).toBeNull();
  });

  it("never calls getBoundingClientRect synchronously on pointermove inside ConcretePoemSheet", () => {
    render(
      <AudioProvider>
        <DeskStage />
      </AudioProvider>
    );
    const spy = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect");
    spy.mockClear();
    const sheet = screen.getByTestId("concrete-poem-sheet");
    fireEvent.pointerMove(sheet, { clientX: 120, clientY: 140 });
    fireEvent.pointerMove(sheet, { clientX: 135, clientY: 155 });
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it("tracks document-relative coordinates across non-zero scrollY without calling getBoundingClientRect on pointermove", () => {
    vi.useFakeTimers();
    const originalScrollY = window.scrollY;
    const rectSpy = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockReturnValue({
        x: 100,
        y: 2500,
        left: 100,
        top: 2500,
        width: 200,
        height: 24,
        right: 300,
        bottom: 2524,
        toJSON: () => ({}),
      } as DOMRect);

    try {
      render(
        <AudioProvider>
          <DeskStage />
        </AudioProvider>
      );

      rectSpy.mockClear();
      Object.defineProperty(window, "scrollY", {
        value: 2400,
        configurable: true,
        writable: true,
      });

      const sheet = screen.getByTestId("concrete-poem-sheet");
      fireEvent.pointerMove(sheet, { clientX: 160, clientY: 112 });
      vi.advanceTimersByTime(32);

      expect(rectSpy).not.toHaveBeenCalled();
      const firstPhrase = sheet.querySelector<HTMLElement>("[data-phrase]");
      expect(firstPhrase?.style.transform).toMatch(/translate3d\((?!0\.00px, 0\.00px)/);
    } finally {
      Object.defineProperty(window, "scrollY", {
        value: originalScrollY,
        configurable: true,
        writable: true,
      });
      rectSpy.mockRestore();
      vi.useRealTimers();
    }
  });

  it("switches concrete poem folios and toggles cassette deck playback", () => {
    render(
      <AudioProvider>
        <DeskStage />
      </AudioProvider>
    );
    expect(screen.getByText(/in the stillness of the shore/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "02" }));
    expect(screen.getByText(/FOLIO 02 \/ CONCRETE/i)).toBeInTheDocument();

    const sideAButton = screen.getByRole("button", { name: /Side A/i });
    fireEvent.click(sideAButton);
    expect(screen.getByText(/Playing/i)).toBeInTheDocument();
    fireEvent.click(sideAButton);
    expect(screen.queryByText(/Playing/i)).toBeNull();
  });
});
