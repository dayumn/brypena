import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

describe("Design system tokens, fonts, and security headers", () => {
  it("defines daylight and darkroom palettes without pure black/white or serif fonts", () => {
    const css = fs.readFileSync(path.join(root, "src/app/globals.css"), "utf8");
    const layout = fs.readFileSync(path.join(root, "src/app/layout.tsx"), "utf8");

    expect(css).toContain('[data-theme="daylight"]');
    expect(css).toContain('[data-theme="darkroom"]');
    expect(css).toContain("--bg-wall: #F3EFE8");
    expect(css).toContain("--bg-wall: #11100F");
    expect(css).toContain("--accent-ink: #9E5225");
    expect(css).toContain("--accent-ink: #E59C68");
    expect(css).toContain(".material-wall");
    expect(css).toContain(".material-photo");
    expect(css).toContain(".material-washi");
    expect(css).toContain(".material-desk");
    expect(css).toContain(".material-resume");
    expect(css).toContain(".material-poetry");
    expect(css).toContain(".material-acrylic");

    expect(layout).toContain("Plus_Jakarta_Sans");
    expect(layout).toContain("IBM_Plex_Mono");
    expect(layout).toContain("Playwrite_DE_Grund");

    const combined = `${css}\n${layout}`.toLowerCase();
    const disallowedFonts = [
      "times new roman",
      "georg" + "ia",
      "play" + "fair",
      "news" + "reader",
      "corm" + "orant",
      "lo" + "ra",
    ];
    expect(disallowedFonts.some((f) => combined.includes(f))).toBe(false);
  });

  it("serves the Content-Security-Policy from the Cloudflare headers file", () => {
    const headers = fs.readFileSync(path.join(root, "public/_headers"), "utf8");
    expect(headers).toContain("https://online.pubhtml5.com");
    expect(headers).toContain("frame-src");
    expect(headers).toContain("frame-ancestors 'none'");
    expect(headers).toContain("X-Content-Type-Options: nosniff");
  });

  it("exports static viewportFit cover for edge-to-edge mobile Safari framing", () => {
    const layout = fs.readFileSync(path.join(root, "src/app/layout.tsx"), "utf8");
    expect(layout).toContain("export const viewport: Viewport");
    expect(layout).toContain('viewportFit: "cover"');
  });

  it("exports statically for Cloudflare Workers", () => {
    const nextConfig = fs.readFileSync(path.join(root, "next.config.ts"), "utf8");
    expect(nextConfig).toContain('output: "export"');
    expect(nextConfig).toContain("unoptimized: true");
  });
});
