import { describe, expect, it } from "vitest";
import { corkboardStickyNotes } from "@/data/corkboard";

describe("3D corkboard sticky notes", () => {
  it("carries the three studio notes in board order", () => {
    expect(corkboardStickyNotes.map((note) => note.id)).toEqual(["dream", "today", "hire-me"]);
  });

  it("keeps the requested dream quote, checklist, and hire-me line", () => {
    const dream = corkboardStickyNotes.find((note) => note.id === "dream");
    expect(dream?.lines?.join(" ")).toMatch(
      /and if your dream scares you—it's a sign that it's worth going after/i
    );

    const today = corkboardStickyNotes.find((note) => note.id === "today");
    expect(today?.checklist).toEqual(["eat", "design", "sleep"]);

    const hire = corkboardStickyNotes.find((note) => note.id === "hire-me");
    expect(hire?.lines?.join(" ").toLowerCase()).toContain("hire me now pls");
  });

  it("lays notes out inside the corkboard frame without overlapping", () => {
    for (const note of corkboardStickyNotes) {
      const [x, y] = note.position;
      expect(Math.abs(x)).toBeLessThan(0.25);
      expect(Math.abs(y)).toBeLessThan(0.2);
    }
    const ys = corkboardStickyNotes.map((note) => note.position[1]);
    expect(new Set(ys).size).toBe(ys.length);
  });
});
