import { describe, expect, it } from "vitest";
import { evaluateStoryBeat, POETRY_STORY_EP, STORY_TIMELINE } from "@/lib/studio-camera";

describe("story timeline poem entry", () => {
  it("lands a desk-poem click on the first poem, not the intro copy", () => {
    const state = evaluateStoryBeat(POETRY_STORY_EP);
    expect(state.beat).toBe("desk-poetry");
    expect(state.poemIndex).toBe(0);
    expect(state.strength).toBeGreaterThan(0.9);
  });

  it("keeps the poetry episode inside the scripted timeline", () => {
    expect(POETRY_STORY_EP).toBeGreaterThanOrEqual(STORY_TIMELINE.poetry[0]);
    expect(POETRY_STORY_EP).toBeLessThan(STORY_TIMELINE.poetry[1]);
  });
});
