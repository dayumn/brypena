export interface CorkboardStickyNote {
  id: string;
  /** Optional heading rendered above the body (e.g. "today:"). */
  heading?: string;
  /** Body paragraphs. Each entry is word-wrapped to the note width. */
  lines?: string[];
  /** Rendered as a checklist with drawn checkboxes. */
  checklist?: string[];
  bg: string;
  ink: string;
  fontSize: number;
  lineHeight: number;
  rotation: number;
  position: [number, number, number];
}

/**
 * Handwritten notes pinned to the 3D corkboard. Kept as plain data so the
 * texture painter can stay in the scene component while copy edits happen here.
 */
export const corkboardStickyNotes: CorkboardStickyNote[] = [
  {
    id: "dream",
    lines: ["and if your dream scares you—it's a sign that it's worth going after"],
    bg: "#F5E7B8",
    ink: "#2B2620",
    fontSize: 17,
    lineHeight: 1.32,
    rotation: -0.05,
    position: [0.212, 0.125, 0.014],
  },
  {
    id: "today",
    heading: "today:",
    checklist: ["eat", "design", "sleep"],
    bg: "#D9E4D5",
    ink: "#1F2A22",
    fontSize: 21,
    lineHeight: 1.34,
    rotation: 0.06,
    position: [0.218, 0.005, 0.014],
  },
  {
    id: "hire-me",
    lines: ["hire me", "now pls"],
    bg: "#F2D9C2",
    ink: "#3A2316",
    fontSize: 29,
    lineHeight: 1.18,
    rotation: -0.03,
    position: [0.205, -0.118, 0.014],
  },
];
