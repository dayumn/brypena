export type ProjectStatus =
  | "LIVE · DEPLOYED"
  | "UX CASE STUDY · VALIDATED"
  | "UX CASE STUDY · TESTED"
  | "RESEARCH PoC · IN PROGRESS"
  | "SYSTEMS CONCEPT · PJDSC 2026";

export interface DecisionTradeoff {
  constraint: string;
  roadNotTaken: string;
  chosenPath: string;
}

export interface FlagshipProject {
  index: string;
  slug: "kubo" | "tara" | "binhi" | "justifui" | "agap-ckd";
  title: string;
  subtitle: string;
  tagline: string;
  displayDate: string;
  status: ProjectStatus;
  role: string;
  owned: string;
  collaborators: string;
  timeline: string;
  methodsOrStack: string[];
  humanTension: string;
  headlineProof: string;
  outcomeHeading: string;
  outcomes: string[];
  tradeoffs: DecisionTradeoff[];
  messyMiddleNotes: string[];
  hindsightLine: string;
  poeticClosing: string;
  images: { src: string; alt: string; caption: string }[];
  logoSrc?: string;
  externalLinks?: { label: string; href: string }[];
  miniatureId: "kubo" | "tara" | "binhi" | "justifui" | "agap-ckd";
}

export interface CraftIndexItem {
  id: string;
  title: string;
  role: string;
  summary: string;
  tags: string[];
  logoSrc?: string;
  image?: { src: string; alt: string };
  link?: { label: string; href: string };
}

export interface WallPhoto {
  src: string;
  alt: string;
  exifStamp?: string;
}

export interface StoryInlineLink {
  phrase: string;
  href?: string;
  color?: string;
  hoverColor?: string;
}

export interface WallCluster {
  id: "uxlb" | "yses" | "los-banos";
  org: string;
  role: string;
  period: string;
  scaleMetric: string;
  humanLesson: string;
  storyLine: string;
  storyLinks?: StoryInlineLink[];
  photos: WallPhoto[];
}

export interface PersonalPinItem {
  id: string;
  kind: "photo" | "sticky-note" | "badge";
  title: string;
  note: string;
  src?: string;
  rotationDeg: number;
  slotStatus: "ready" | "awaiting-photo";
}

export interface ResumeEntry {
  title: string;
  org: string;
  period: string;
  highlights: string[];
}

export interface ResumeData {
  name: string;
  headline: string;
  location: string;
  email: string;
  links: { label: string; href: string }[];
  pdfPath: string;
  education: ResumeEntry[];
  experience: ResumeEntry[];
  leadership: ResumeEntry[];
  honors: string[];
  skills: { category: string; items: string }[];
}

export interface ConcretePoem {
  id: string;
  folio: string;
  title: string;
  layout: "stanza" | "concrete-drift";
  lines: { text: string; indentCh?: number; italic?: boolean }[];
}

export interface DeskBook {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  note: string;
  status: "published-pubhtml5" | "viewable-pdf" | "pending-agnostic-edit";
  embedUrl?: string;
  publicUrl?: string;
  pdfPath?: string;
  coverSrc?: string;
  spineColor: string;
}

export interface CassetteTrack {
  id: string;
  side: "A" | "B";
  title: string;
  originalArtist: string;
  note: string;
  audioSrc: string | null;
  durationLabel: string;
}
