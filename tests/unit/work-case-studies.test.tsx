import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { flagshipProjects } from "@/data/projects";
import { FlagshipGrid } from "@/components/work/FlagshipGrid";
import { CraftIndex } from "@/components/work/CraftIndex";
import { CaseStudySpine } from "@/components/work/CaseStudySpine";
import { CaseStudyReaderOverlay } from "@/components/work/CaseStudyReaderOverlay";
import { acquireScrollLock, getScrollLockCount } from "@/lib/scroll-lock";
import { KuboTelemetryScrub } from "@/components/work/miniatures/KuboTelemetryScrub";
import { TaraConstraintSwitcher } from "@/components/work/miniatures/TaraConstraintSwitcher";
import { BinhiIterationStrip } from "@/components/work/miniatures/BinhiIterationStrip";
import { JustifUiCitationContrast } from "@/components/work/miniatures/JustifUiCitationContrast";
import { AgapCkdBoundaryToggle } from "@/components/work/miniatures/AgapCkdBoundaryToggle";

describe("Act 1 Work Showcase, Craft Index, and CaseStudySpine", () => {
  it("renders all 5 Flagship projects with honest lifecycle badges", () => {
    render(<FlagshipGrid />);
    expect(screen.getByText("Kubo")).toBeInTheDocument();
    expect(screen.getByText("tarâ!")).toBeInTheDocument();
    expect(screen.getByText("Binhi")).toBeInTheDocument();
    expect(screen.getByText("JustifUI")).toBeInTheDocument();
    expect(screen.getByText("AGAP-CKD")).toBeInTheDocument();

    expect(screen.getByText("LIVE · DEPLOYED")).toBeInTheDocument();
    expect(screen.getByText("UX CASE STUDY · VALIDATED")).toBeInTheDocument();
    expect(screen.getByText("UX CASE STUDY · TESTED")).toBeInTheDocument();
    expect(screen.getByText("RESEARCH PoC · IN PROGRESS")).toBeInTheDocument();
    expect(screen.getByText("SYSTEMS CONCEPT · PJDSC 2026")).toBeInTheDocument();

    const links = screen.getAllByRole("link", { name: /Open Case Study/i });
    expect(links).toHaveLength(5);
    expect(links[0]).toHaveAttribute("href", "/work/kubo");
    expect(links[4]).toHaveAttribute("href", "/work/agap-ckd");
  });

  it("expands Craft Index rows on click without hiding other builds or listing QE 360 internship", () => {
    render(<CraftIndex />);
    expect(screen.queryByRole("button", { name: /QE 360/i })).not.toBeInTheDocument();
    const tuklasBtn = screen.getByRole("button", { name: /Tuklas/i });
    expect(tuklasBtn).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(tuklasBtn);
    expect(tuklasBtn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/buddy similarity-search algorithm/i)).toBeInTheDocument();
    expect(screen.getByText("Anico")).toBeInTheDocument();

    fireEvent.click(tuklasBtn);
    expect(tuklasBtn).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText(/buddy similarity-search algorithm/i)).not.toBeInTheDocument();
  });

  it("renders Back to Studio plus previous and next navigation inside CaseStudySpine", () => {
    const justifui = flagshipProjects.find((p) => p.slug === "justifui")!;
    const binhi = flagshipProjects.find((p) => p.slug === "binhi")!;
    const agap = flagshipProjects.find((p) => p.slug === "agap-ckd")!;
    render(<CaseStudySpine project={justifui} prevProject={binhi} nextProject={agap} />);

    const backLinks = screen.getAllByRole("link", { name: /Back to Studio/i });
    expect(backLinks[0]).toHaveAttribute("href", "/#act-work");
    expect(screen.getByRole("link", { name: /Previous: Binhi/i })).toHaveAttribute(
      "href",
      "/work/binhi"
    );
    expect(screen.getByRole("link", { name: /Next: AGAP-CKD/i })).toHaveAttribute(
      "href",
      "/work/agap-ckd"
    );
  });

  it("toggles interactive states across all 5 case-study miniatures", () => {
    const { unmount: unmountKubo } = render(<KuboTelemetryScrub />);
    expect(screen.getByText(/LCP 4\.07s/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Telemetry Fix/i }));
    expect(screen.getByText(/1,943\+ users/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Lab Assumption/i }));
    expect(screen.getByText(/75\.5 SUS/i)).toBeInTheDocument();
    unmountKubo();

    const { unmount: unmountTara } = render(<TaraConstraintSwitcher />);
    expect(screen.getByText(/120\.64s vs 257\.89s/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Luto \(Dorm Pot\)/i }));
    expect(screen.getByText(/p < \.001 cognitive load drop/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Labas \(Step Out\)/i }));
    expect(screen.getByText(/carinderias under ₱65/i)).toBeInTheDocument();
    unmountTara();

    const { unmount: unmountBinhi } = render(<BinhiIterationStrip />);
    expect(screen.getByText(/Dense text labels stalled/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Compare: Early Card Draft/i }));
    expect(screen.getByText(/100% quiz accuracy/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Compare: Lolo Bayani Loop/i }));
    expect(screen.getByText(/Dense text labels stalled/i)).toBeInTheDocument();
    unmountBinhi();

    const { unmount: unmountJustif } = render(<JustifUiCitationContrast />);
    expect(screen.getByText(/Unverifiable guess/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /DOM-Grounded Proof/i }));
    expect(screen.getByText(/WCAG 2\.2 SC 2\.5\.8/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Generic Screenshot AI/i }));
    expect(screen.getByText(/Unverifiable guess/i)).toBeInTheDocument();
    unmountJustif();

    render(<AgapCkdBoundaryToggle />);
    expect(screen.getByText(/never silently overwrite/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Saved Worklist/i }));
    expect(screen.getByText(/Approved field-screening rounds stay locked/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Editable Plan/i }));
    expect(screen.getByText(/Draft municipal awareness-gap simulations/i)).toBeInTheDocument();
  });

  it("restores clean root overflow without body scroll-lock when overlapping parent and CaseStudyReaderOverlay Esc close", () => {
    vi.useFakeTimers();
    try {
      const releaseParent = acquireScrollLock();
      expect(getScrollLockCount()).toBe(1);
      expect(document.documentElement.style.overflow).toBe("clip");
      expect(document.body.style.overflow).toBe("");

      const handleClose = vi.fn();
      const { rerender } = render(
        <CaseStudyReaderOverlay
          slug="kubo"
          onSelectSlug={() => {}}
          onClose={handleClose}
        />
      );
      expect(getScrollLockCount()).toBe(2);
      expect(document.body.style.overflow).toBe("");

      fireEvent.keyDown(window, { key: "Escape" });
      act(() => {
        vi.advanceTimersByTime(220);
      });
      expect(handleClose).toHaveBeenCalledTimes(1);

      rerender(
        <CaseStudyReaderOverlay
          slug={null}
          onSelectSlug={() => {}}
          onClose={handleClose}
        />
      );
      expect(getScrollLockCount()).toBe(1);
      releaseParent();
      expect(getScrollLockCount()).toBe(0);
      expect(document.documentElement.style.overflow).toBe("");
      expect(document.body.style.overflow).toBe("");
    } finally {
      vi.useRealTimers();
    }
  });
});
