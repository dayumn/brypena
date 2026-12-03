import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WallStage } from "@/components/wall/WallStage";

describe("Act 2 Lively Personal Wall", () => {
  it("renders UXLB, YSES, and Los Baños clusters and expands human captions on toggle", () => {
    render(<WallStage />);
    expect(screen.getByText("UXLB (UX Elbi)")).toBeInTheDocument();
    expect(screen.getByText("Young Software Engineers' Society")).toBeInTheDocument();
    expect(screen.getByText(/Los Baños Outreach/i)).toBeInTheDocument();

    const trigger = screen.getByRole("button", { name: /UXLB \(UX Elbi\)/i });
    fireEvent.click(trigger);
    expect(screen.getByText(/First UX organization in the UP System/i)).toBeInTheDocument();
  });

  it("includes ambient personal wall slots and sticky notes", () => {
    render(<WallStage />);
    expect(screen.getByText(/sit with the user first/i)).toBeInTheDocument();
    expect(screen.getByText(/Family & Friends/i)).toBeInTheDocument();
  });
});
