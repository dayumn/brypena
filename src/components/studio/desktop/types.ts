export type ClusterId = "education" | "honors" | "professional" | "communities";

export type ActiveDesktopApp = "resume" | "mail" | null;

export interface ClusterFileItem {
  id: string;
  clusterId: ClusterId;
  title: string;
  subtitle: string;
  role?: string;
  period?: string;
  summary: string;
  highlights: string[];
  href?: string;
  hrefLabel?: string;
  src: string;
  alt: string;
  visual: "diecut" | "badge";
  badgeBg?: string;
  imgPad?: string;
  offset: {
    x: number;
    y: number;
    rotate: number;
  };
}

export interface ClusterSpec {
  id: ClusterId;
  label: string;
  accent: string;
  items: ClusterFileItem[];
}
