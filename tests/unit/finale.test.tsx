import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MonitorFinale } from "@/components/studio/MonitorFinale";
import { StudioThemeProvider } from "@/components/studio/StudioThemeProvider";

describe("MonitorFinale", () => {
  const originalClipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, "clipboard");

  beforeEach(() => {
    document.documentElement.setAttribute("data-theme", "daylight");
  });

  afterEach(() => {
    if (originalClipboardDescriptor) {
      Object.defineProperty(navigator, "clipboard", originalClipboardDescriptor);
    } else {
      Reflect.deleteProperty(navigator, "clipboard");
    }
  });

  it("renders the closing line, icon-only resume download link, and theme toggle", () => {
    render(
      <StudioThemeProvider>
        <MonitorFinale onBackToTop={vi.fn()} />
      </StudioThemeProvider>
    );

    expect(
      screen.getByRole("heading", { name: "Let's build a story, together" })
    ).toBeInTheDocument();

    const pdfLink = screen.getByRole("link", { name: "Download resume (PDF)" });
    expect(pdfLink).toHaveAttribute("href", "/bryant-pena-resume.pdf");
    expect(pdfLink).toHaveAttribute("download");

    expect(
      screen.getByRole("button", { name: "Switch to Darkroom (L)" })
    ).toBeInTheDocument();
  });

  it("copies email to clipboard and toggles theme + Back to Studio callback", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    const onBackToTop = vi.fn();

    render(
      <StudioThemeProvider>
        <MonitorFinale onBackToTop={onBackToTop} />
      </StudioThemeProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Copy Email" }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith("hello@brypena.com");
      expect(
        screen.getByRole("button", { name: "Copied hello@brypena.com" })
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Switch to Darkroom (L)" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("darkroom");
    expect(
      screen.getByRole("button", { name: "Switch to Daylight (L)" })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Back to Studio/i }));
    expect(onBackToTop).toHaveBeenCalledTimes(1);
  });
});
