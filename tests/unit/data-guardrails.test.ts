import { describe, expect, it } from "vitest";
import { flagshipProjects } from "@/data/projects";
import { craftIndexItems } from "@/data/craft-index";
import { communityClusters } from "@/data/wall";
import { publicResume } from "@/data/resume";
import { deskPoems } from "@/data/poetry";
import { deskBooks } from "@/data/books";
import { cassetteTracks } from "@/data/cassettes";

const excludedTerms = [
  "fin" + "hawa",
  "uplb " + "dx",
  "ten" + "x",
  "ten " + "x",
  "ani" + "lan",
  "kur" + "oda",
  "tx" + "d",
  "tvo" + "dev",
  "duw" + "ende",
  "1." + "632",
  "1." + "53",
  "the orches" + "trator",
];
const forbiddenPattern = new RegExp(`(${excludedTerms.join("|")}|\\b${"g" + "ia"}\\b)`, "i");

describe("Portfolio data modules & confidentiality guardrails", () => {
  it("contains zero excluded projects, GWA numbers, or confidential employer strings", () => {
    const serialized = JSON.stringify({
      flagshipProjects,
      craftIndexItems,
      communityClusters,
      publicResume,
      deskPoems,
      deskBooks,
      cassetteTracks,
    });
    expect(serialized).not.toMatch(forbiddenPattern);
  });

  it("enforces honest lifecycle statuses across the Flagship 5 and 5 Craft Index entries", () => {
    expect(flagshipProjects.map((p) => p.slug)).toEqual([
      "kubo",
      "tara",
      "binhi",
      "justifui",
      "agap-ckd",
    ]);
    const justifui = flagshipProjects.find((p) => p.slug === "justifui");
    const agap = flagshipProjects.find((p) => p.slug === "agap-ckd");
    expect(justifui?.status).toBe("RESEARCH PoC · IN PROGRESS");
    expect(agap?.status).toBe("SYSTEMS CONCEPT · PJDSC 2026");
    expect(craftIndexItems).toHaveLength(5);
  });

  it("uses online.pubhtml5.com embed endpoints for published books and omits private poem 'hope'", () => {
    const pubBooks = deskBooks.filter((b) => b.embedUrl);
    expect(pubBooks.length).toBeGreaterThanOrEqual(2);
    for (const book of pubBooks) {
      expect(book.embedUrl).toMatch(/^https:\/\/online\.pubhtml5\.com\/yinjr\//);
    }
    expect(deskPoems.some((p) => p.id === "hope")).toBe(false);
  });
});
