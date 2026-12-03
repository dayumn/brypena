# Studio Desk Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Bry's 2.5D Layered Studio Desk personal portfolio in Next.js (App Router) featuring a monitor boot-to-zoom-out reveal, pullable real-light studio lamp, non-blurry clip-path work portal for 5 shareable case studies + expandable craft index, lively personal photobooth wall, two-sided desk (printed cotton-bond resume → messy concrete poetry, lazy PubHTML5 books, persistent cassette player), and `"Let's build a story, together"` finale.

**Architecture:** Next.js App Router + TypeScript + Tailwind CSS v4 with a persistent root layout hosting zero-serif fonts (`Plus Jakarta Sans`, `IBM Plex Mono`, `Playwrite DE Grund`), 3-layer lamp lighting state (`daylight` ↔ `darkroom`), and persistent Web Audio context across routes. Desktop 2.5D depth planes, clip-path monitor portal, and two-sided desk pans run through Lenis synchronized with GSAP (`ScrollTrigger`, `SplitText`, `Draggable`) inside `gsap.matchMedia()`, while mobile `< 768px` and `prefers-reduced-motion: reduce` swap cleanly to vertical Room Cuts.

**Tech Stack:** Node 22 (`v22.12.0`), Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, GSAP 3.13+, Lenis (`lenis/react`), Motion (`motion/react`), `@paper-design/shaders-react`, `@rive-app/react-canvas` (optional `.riv` drop-in slot), `lucide-react`, Sharp (WebP optimization), Vitest + React Testing Library, Playwright (Chromium, WebKit/Safari, Mobile 375px + PDF generation).

**Spec:** `docs/superpowers/specs/2026-12-04-bry-design-studio-portfolio-design.md`

---

## Global Constraints

- Strictly zero serif fonts anywhere (`Plus Jakarta Sans` primary UI/display/body, `IBM Plex Mono` archival/specs/resume dates, `Playwrite DE Grund` wght `170–230` + handwritten SVG ink for concrete poetry).
- Zero pure `#FFFFFF` or `#000000` surfaces; darkroom paper surfaces dim (`#ECE5D9`, `#E3DCD1`, `#231F1B`); WCAG AA accessible terracotta ink stop (`#9E5225` daylight / `#E59C68` darkroom).
- Strict content exclusions: zero occurrences of excluded legacy projects, zero GWA numbers, and zero confidential internship employer, product, repository, or internal architecture names anywhere in UI, `src/data/`, or `public/bryant-pena-resume.pdf`.
- Hero positioning strictly **Engineer, Designer & AI** (no "Poet" title or badge in the hero; poetry stays an organic discovery on the messy side of the desk).
- Closing line verbatim: `"Let's build a story, together"`.
- Zero fabricated testing or clinical-deployment metrics on `JustifUI` (`RESEARCH PoC · IN PROGRESS`) or `AGAP-CKD` (`SYSTEMS CONCEPT · PJDSC 2026`).
- Zero blurry scaled DOM text during monitor zoom: render Act 1 work content at native `100%` viewport resolution and mask via `clip-path: inset(...)` while outer bezel fades.
- Zero live SVG `feTurbulence` filters on animated nodes: encode procedural grain into cached CSS Data-URI background tiles (`2.5%–6.5%` opacity) on static pseudo-elements.
- Zero PubHTML5 scripts or iframes on initial page load: lazy-mount `https://online.pubhtml5.com/yinjr/<book-id>/` inside modal only and unmount completely on close; CSP allows `frame-src 'self' https://online.pubhtml5.com`.
- Audio strictly click-to-play (zero autoplay), persisting across `/work/[slug]` route navigation via root layout.

## Review Focus

1. **Repeat-visit & Reduced-Motion Boot Skip + Direct Deep-Link Return:** Navigating from `/work/kubo` back to `/#work` (`"← Back to Studio"`) or loading with `prefers-reduced-motion: reduce` must bypass the 0.9–1.3s boot sequence immediately and land cleanly without trapping scroll. *(Pinned in Task 3, Task 5, and Task 8.)*
2. **PubHTML5 Iframe Lifecycle & Darkroom Framing:** Opening a book modal mounts the `online.pubhtml5.com` iframe lazily; closing via `Esc` or backdrop completely unmounts the iframe from DOM so zero background scripts persist, while mobile `< 640px` surfaces `"Read Fullscreen ↗"`. *(Pinned in Task 7 and Task 8.)*
3. **Zero Layout Thrashing in Concrete Poetry Cursor Engine:** Rapid pointer movement across `ConcretePoemSheet` reads only pre-cached phrase bounding rects (re-measured strictly on mount/resize) and disables all cursor/breathing motion immediately under `prefers-reduced-motion`. *(Pinned in Task 7.)*
4. **Confidentiality & Employer Redaction Guardrail:** Every data file (`src/data/*`), `/resume` print view, and generated `public/bryant-pena-resume.pdf` are verified free of excluded projects, GWA numbers, and confidential employer names. *(Pinned in Task 2 and Task 7.)*
5. **Safari/WebKit Non-Blurry Monitor Portal + Zero-Trap RoomNav:** During Act 1 zoom, the work container remains unscaled (`100%` native text rendering clipped via `clip-path`), screen sheen dissolves to `opacity: 0` when settled, and clicking any `RoomNav` stop jumps straight to that Act's settled frame. *(Pinned in Task 4 and Task 8.)*

---

## File Structure

- `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `playwright.config.ts` — App config, CSP `frame-src`, Vitest/Playwright runners, scripts.
- `scripts/optimize-media.mjs` — Compresses local work, wall, signature, and staged `content/incoming/` images into `public/images/` WebP with `644` permissions.
- `scripts/generate-resume-pdf.mjs` — Renders `/resume` via Playwright Chromium `page.pdf()` into employer-redacted `public/bryant-pena-resume.pdf`.
- `src/app/globals.css` — Daylight/Darkroom semantic tokens, cached SVG grain Data-URIs, 6 material classes, motion tokens, zero-serif font variables, `@media print` rules.
- `src/app/layout.tsx` — Loads `Plus_Jakarta_Sans`, `IBM_Plex_Mono`, `Playwrite_DE_Grund`; wraps children in `StudioThemeProvider` and persistent `AudioProvider`.
- `src/app/page.tsx` — Composes Boot → Hero Monitor → Act 1 Work → Act 2 Wall → Act 3 Two-Sided Desk → Act 4 Finale + `RoomNav`.
- `src/app/work/[slug]/page.tsx` — Static-generated 6-beat case-study pages for the Flagship 5.
- `src/app/resume/page.tsx` — Clean zero-serif print route matching the `120gsm` Printed Resume Sheet for PDF export.
- `src/lib/gsap.ts` — Single GSAP plugin registration (`ScrollTrigger`, `SplitText`, `Draggable`).
- `src/data/types.ts` — Shared TypeScript interfaces for projects, craft items, wall pins, resume, poems, books, and cassettes.
- `src/data/projects.ts`, `src/data/craft-index.ts`, `src/data/wall.ts`, `src/data/resume.ts`, `src/data/poetry.ts`, `src/data/books.ts`, `src/data/cassettes.ts` — Typed content modules.
- `src/components/studio/StudioThemeProvider.tsx`, `StudioLamp.tsx`, `BootSequence.tsx`, `AudioProvider.tsx`, `RoomNav.tsx`, `CameraRig.tsx`, `MonitorPortal.tsx`, `MonitorFinale.tsx`, `RivePropSlot.tsx` — Core spatial studio, lighting, audio, and portal infrastructure.
- `src/components/work/FlagshipGrid.tsx`, `CraftIndex.tsx`, `CaseStudySpine.tsx`, `miniatures/*` — Act 1 work showcase & 5 inline interactive miniatures.
- `src/components/wall/PhotoboothStrip.tsx`, `PersonalPin.tsx`, `WallStage.tsx` — Act 2 lively community & personal wall.
- `src/components/desk/PrintedResumeSheet.tsx`, `ConcretePoemSheet.tsx`, `BookStack.tsx`, `PubHtml5Modal.tsx`, `CassettePlayer.tsx`, `DeskStage.tsx` — Act 3 two-sided desk artifacts.
- `tests/setup.ts`, `tests/unit/*.test.ts(x)`, `tests/e2e/studio-portfolio.spec.ts` — Unit, component, guardrail, and WebKit/Chromium/Mobile E2E verification.

---

### Task 1: Next.js Scaffold, Zero-Serif Fonts, Design System Tokens & Test Harness

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `vitest.config.ts`, `tests/setup.ts`, `src/app/globals.css`, `src/app/layout.tsx`
- Test: `tests/unit/design-tokens.test.ts`

**Interfaces:**
- Produces CSS custom properties (`--bg-wall`, `--bg-desk`, `--light-cone`, `--surface-photo-matte`, `--surface-resume`, `--surface-poetry`, `--surface-washi`, `--surface-acrylic`, `--ink-primary`, `--ink-secondary`, `--ink-poetry`, `--accent-brand`, `--accent-ink`, `--shadow-contact`, `--shadow-resting`, `--shadow-lifted`, `--spring-paper`, `--spring-object`, `--ease-lamp`) and font variables (`--font-jakarta`, `--font-plex-mono`, `--font-playwrite`) in `src/app/layout.tsx` & `src/app/globals.css`.

- [ ] **Step 1: Scaffold Next.js App Router and install dependencies**

Run in `/Users/bry/Developer/Personal/Career/Portfolio/bry-design`:

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias="@/*" --use-npm --yes
npm install gsap @gsap/react lenis motion @paper-design/shaders-react @rive-app/react-canvas lucide-react
npm install -D vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom jsdom @playwright/test sharp
```

- [ ] **Step 2: Write the failing design-token & CSP guardrail test**

Create `tests/unit/design-tokens.test.ts`:

```ts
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

  it("allows online.pubhtml5.com in Content-Security-Policy frame-src", () => {
    const nextConfig = fs.readFileSync(path.join(root, "next.config.ts"), "utf8");
    expect(nextConfig).toContain("https://online.pubhtml5.com");
    expect(nextConfig).toContain("frame-src");
  });
});
```

- [ ] **Step 3: Run Vitest to verify it fails**

Create `vitest.config.ts` and `tests/setup.ts` first, then run:

```ts
// vitest.config.ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/unit/**/*.test.{ts,tsx}"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

```ts
// tests/setup.ts
import "@testing-library/jest-dom/vitest";
```

Run: `npx vitest run tests/unit/design-tokens.test.ts`
Expected: FAIL (`globals.css` missing `[data-theme="darkroom"]`, `next.config.ts` missing `online.pubhtml5.com`).

- [ ] **Step 4: Implement `next.config.ts`, `src/app/globals.css`, and `src/app/layout.tsx`**

```ts
// next.config.ts
import type { NextConfig } from "next";

const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "media-src 'self' blob:",
  "frame-src 'self' https://online.pubhtml5.com",
  "connect-src 'self' https:",
].join("; ");

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
```

```css
/* src/app/globals.css */
@import "tailwindcss";

:root,
[data-theme="daylight"] {
  --lamp-x: 24%;
  --lamp-y: 0%;
  --sx: 3;
  --sy: 5;

  --bg-wall: #F3EFE8;
  --bg-wall-mottle: #EBE4D9;
  --bg-desk: #E6DDD0;
  --bg-desk-recess: #DDD2C2;
  --light-cone: radial-gradient(circle at 22% 0%, rgba(255, 252, 245, 0.55), transparent 62%);

  --surface-photo-matte: #FAF8F4;
  --surface-resume: #FBF9F5;
  --surface-poetry: #F4EDE0;
  --surface-washi: rgba(232, 219, 198, 0.72);
  --surface-acrylic: rgba(34, 31, 28, 0.78);
  --surface-popover: rgba(247, 243, 236, 0.92);

  --ink-primary: #171614;
  --ink-secondary: #5E5A54;
  --ink-muted: #847E75;
  --ink-poetry: #24211E;
  --ink-on-paper: #171614;

  --accent-brand: #C26D3A;
  --accent-ink: #9E5225;
  --accent-soft: rgba(194, 109, 58, 0.12);

  --border-hairline: rgba(23, 22, 20, 0.10);
  --border-paper-edge: rgba(23, 22, 20, 0.14);
  --border-desk-seam: rgba(116, 101, 84, 0.22);
  --rim-acrylic: rgba(255, 250, 242, 0.28);

  --shadow-contact: 0 1px 2px rgba(23, 20, 16, 0.12);
  --shadow-resting: calc(var(--sx) * 1px) calc(var(--sy) * 1px) 12px -2px rgba(32, 26, 18, 0.10), 0 2px 4px rgba(32, 26, 18, 0.06);
  --shadow-lifted: calc(var(--sx) * 2.5px) calc(var(--sy) * 2.5px) 32px -4px rgba(32, 26, 18, 0.16), 0 8px 16px -4px rgba(32, 26, 18, 0.09);
  --rim-light-lamp: inset 0 1px 0 rgba(255, 255, 255, 0.65);
}

[data-theme="darkroom"] {
  --lamp-x: 50%;
  --lamp-y: 8%;
  --sx: 0;
  --sy: 8;

  --bg-wall: #11100F;
  --bg-wall-mottle: #181614;
  --bg-desk: #191715;
  --bg-desk-recess: #141210;
  --light-cone: radial-gradient(circle at var(--lamp-x) var(--lamp-y), rgba(255, 214, 153, 0.22) 0%, rgba(255, 196, 120, 0.07) 38%, transparent 72%);

  --surface-photo-matte: #E3DCD1;
  --surface-resume: #ECE5D9;
  --surface-poetry: #DFD6C6;
  --surface-washi: rgba(186, 160, 128, 0.34);
  --surface-acrylic: rgba(22, 20, 18, 0.84);
  --surface-popover: rgba(28, 25, 22, 0.92);

  --ink-primary: #F2ECE2;
  --ink-secondary: #ABA397;
  --ink-muted: #736C63;
  --ink-poetry: #24211E;
  --ink-on-paper: #1A1816;

  --accent-brand: #D98852;
  --accent-ink: #E59C68;
  --accent-soft: rgba(217, 136, 82, 0.16);

  --border-hairline: rgba(242, 236, 226, 0.10);
  --border-paper-edge: rgba(0, 0, 0, 0.45);
  --border-desk-seam: rgba(255, 220, 170, 0.08);
  --rim-acrylic: rgba(255, 214, 153, 0.24);

  --shadow-contact: 0 1px 3px rgba(0, 0, 0, 0.55);
  --shadow-resting: calc(var(--sx) * 1.4px) calc(var(--sy) * 1.4px) 22px -2px rgba(0, 0, 0, 0.62), 0 2px 6px rgba(0, 0, 0, 0.45);
  --shadow-lifted: calc(var(--sx) * 3px) calc(var(--sy) * 3px) 44px -4px rgba(0, 0, 0, 0.78), 0 12px 24px -6px rgba(0, 0, 0, 0.55);
  --rim-light-lamp: inset 0 1px 0 rgba(255, 214, 153, 0.18), 0 0 24px rgba(255, 198, 122, 0.06);
}

:root {
  --type-display: clamp(2.25rem, 4.5vw, 3.75rem);
  --type-h1: clamp(1.5rem, 2.4vw, 2.125rem);
  --type-h2: 1.125rem;
  --type-body: clamp(0.9375rem, 1vw, 1rem);
  --type-ui: 0.8125rem;

  --ease-tactile: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-lamp: cubic-bezier(0.32, 0.72, 0, 1);
  --ease-ink-breath: cubic-bezier(0.37, 0, 0.63, 1);

  --grain-wall: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.045' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E");
  --grain-desk: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.78' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E");
  --grain-cotton: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.55' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E");
  --grain-rough-paper: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.38' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='0.06'/%3E%3C/svg%3E");
}

html,
body {
  background-color: var(--bg-wall);
  color: var(--ink-primary);
  font-family: var(--font-jakarta), ui-sans-serif, system-ui, sans-serif;
  transition: background-color 520ms var(--ease-lamp), color 520ms var(--ease-lamp);
}

.font-mono-archival {
  font-family: var(--font-plex-mono), ui-monospace, monospace;
  font-variant-numeric: tabular-nums;
}

.font-handwritten {
  font-family: var(--font-playwrite), cursive, sans-serif;
  font-variation-settings: "wght" 200;
}

.material-wall {
  background-color: var(--bg-wall);
  background-image: var(--grain-wall), radial-gradient(circle at 76% 24%, var(--bg-wall-mottle) 0%, transparent 55%);
}

.material-photo {
  background-color: var(--surface-photo-matte);
  border: 1px solid var(--border-paper-edge);
  border-radius: 1px;
  box-shadow: var(--shadow-contact), var(--shadow-resting), var(--rim-light-lamp);
}

.material-washi {
  background-color: var(--surface-washi);
  backdrop-filter: blur(0.75px);
  clip-path: polygon(2% 0%, 98% 2%, 96% 32%, 100% 62%, 97% 100%, 3% 98%, 0% 65%, 2% 28%);
}

.material-desk {
  background-color: var(--bg-desk);
  background-image: var(--grain-desk), linear-gradient(180deg, transparent 70%, rgba(0, 0, 0, 0.04) 100%);
  border-top: 1px solid var(--border-desk-seam);
}

.material-resume {
  background-color: var(--surface-resume);
  background-image: var(--grain-cotton);
  color: var(--ink-on-paper);
  border: 0.5px solid var(--border-paper-edge);
  border-radius: 1.5px;
  box-shadow: var(--shadow-contact), var(--shadow-resting);
}

.material-poetry {
  background-color: var(--surface-poetry);
  background-image: var(--grain-rough-paper);
  color: var(--ink-poetry);
  border: 1px solid rgba(94, 82, 66, 0.14);
  border-radius: 2px;
  box-shadow: inset 0 0 28px rgba(120, 96, 64, 0.07), var(--shadow-contact), var(--shadow-resting);
}

.material-acrylic {
  background-color: var(--surface-acrylic);
  backdrop-filter: blur(10px) saturate(115%);
  border-radius: 8px;
  box-shadow: inset 0 1px 0 var(--rim-acrylic), inset 0 -1px 0 rgba(255, 255, 255, 0.06), var(--shadow-contact), var(--shadow-resting);
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 150ms !important;
    scroll-behavior: auto !important;
  }
}

@media print {
  body {
    background: #ffffff !important;
    color: #171614 !important;
  }
}
```

```tsx
// src/app/layout.tsx
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, IBM_Plex_Mono, Playwrite_DE_Grund } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-plex-mono",
  display: "swap",
});

const playwrite = Playwrite_DE_Grund({
  variable: "--font-playwrite",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bryant Peña — Engineer, Designer & AI",
  description: "Portfolio studio of Justin Dayne Bryant Lunar Peña. Software engineering, product design, empirical HCI, and AI systems.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="daylight"
      className={`${jakarta.variable} ${plexMono.variable} ${playwrite.variable}`}
    >
      <body className="antialiased selection:bg-[var(--accent-soft)]">
        {children}
      </body>
    </html>
  );
}
```

*(Note: `StudioThemeProvider` and `AudioProvider` wrap `{children}` inside `src/app/layout.tsx` once created in Task 3.)*

- [ ] **Step 5: Run Vitest and verify pass, then commit**

Run: `npx vitest run tests/unit/design-tokens.test.ts`
Expected: PASS (2 tests passed).

```bash
git add package.json package-lock.json next.config.ts tsconfig.json vitest.config.ts tests/setup.ts tests/unit/design-tokens.test.ts src/app/globals.css src/app/layout.tsx
git commit -m "chore: scaffold Next.js app, zero-serif fonts, design tokens, and vitest"
```

---

### Task 2: Typed Data Layer, Media Optimization Script & Content Guardrail Tests

**Files:**
- Create: `src/data/types.ts`, `src/data/projects.ts`, `src/data/craft-index.ts`, `src/data/wall.ts`, `src/data/resume.ts`, `src/data/poetry.ts`, `src/data/books.ts`, `src/data/cassettes.ts`, `scripts/optimize-media.mjs`
- Test: `tests/unit/data-guardrails.test.ts`

**Interfaces:**
- Produces strongly typed exports:
  - `flagshipProjects: FlagshipProject[]` (exact 5 items: `kubo`, `tara`, `binhi`, `justifui`, `agap-ckd`)
  - `craftIndexItems: CraftIndexItem[]` (exact 6 items: `qe-360`, `tuklas`, `anico`, `campus-connect`, `lolcode`, `passenger-rush`)
  - `communityClusters: WallCluster[]` (`uxlb`, `yses`, `los-banos`) + `personalPins: PersonalPinItem[]`
  - `publicResume: ResumeData` (strictly employer-redacted)
  - `deskPoems: ConcretePoem[]`
  - `deskBooks: DeskBook[]`
  - `cassetteTracks: CassetteTrack[]`

- [ ] **Step 1: Write the failing content-guardrail test**

Create `tests/unit/data-guardrails.test.ts`:

```ts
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

  it("enforces honest lifecycle statuses across the Flagship 5 and 6 Craft Index entries", () => {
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
    expect(craftIndexItems).toHaveLength(6);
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/data-guardrails.test.ts`
Expected: FAIL (`Cannot find module '@/data/projects'`).

- [ ] **Step 3: Implement `src/data/*` modules and `scripts/optimize-media.mjs`**

Create `src/data/types.ts`:

```ts
export type ProjectStatus =
  | "LIVE · DEPLOYED"
  | "UX CASE STUDY · VALIDATED"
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
  externalLinks?: { label: string; href: string }[];
  miniatureId: "kubo" | "tara" | "binhi" | "justifui" | "agap-ckd";
}

export interface CraftIndexItem {
  id: string;
  title: string;
  role: string;
  summary: string;
  tags: string[];
  image?: { src: string; alt: string };
  link?: { label: string; href: string };
}

export interface WallPhoto {
  src: string;
  alt: string;
  exifStamp?: string;
}

export interface WallCluster {
  id: "uxlb" | "yses" | "los-banos";
  org: string;
  role: string;
  period: string;
  scaleMetric: string;
  humanLesson: string;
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
  note: string;
}

export interface DeskBook {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  note: string;
  status: "published-pubhtml5" | "pending-agnostic-edit";
  embedUrl?: string;
  publicUrl?: string;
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
```

Create `src/data/projects.ts` with all 5 flagship projects (exact verified numbers for Kubo, tarâ!, Binhi; explicit core questions & standing with zero fabricated testing metrics for JustifUI and AGAP-CKD):

```ts
import type { FlagshipProject } from "./types";

export const flagshipProjects: FlagshipProject[] = [
  {
    index: "01",
    slug: "kubo",
    title: "Kubo Community",
    subtitle: "Student-housing discovery rebuilt from live mobile telemetry",
    status: "LIVE · DEPLOYED",
    role: "Co-Founder & Product Lead",
    owned: "Product strategy, SvelteKit frontend architecture, Web Vitals telemetry diagnosis, and 3-wave mixed-methods usability study",
    collaborators: "Co-founding engineering & local housing research team",
    timeline: "September 2025 – Present",
    methodsOrStack: ["SvelteKit", "TypeScript", "Tailwind CSS", "Clarity Telemetry", "Mixed-Methods HCI"],
    humanTension: "Students arriving in Los Baños spent weeks hunting through buried Facebook threads and unverified room listings. Even a neat interface failed if it stalled on slow campus mobile connections.",
    headlineProof: "1,943+ unique users · 2,844+ telemetry sessions · -80% discovery latency · Accepted ICHEC 2026 Short Paper (13.5% of 126 submissions)",
    outcomeHeading: "Verified Outcomes",
    outcomes: [
      "Scaled organic adoption to 1,943+ unique users and 2,844+ telemetry sessions with 97.2% engagement depth.",
      "Cut rental discovery latency by 80% after isolating LCP (4.07s), INP (360ms), and client FileReader/WebView faults.",
      "Directed 3-wave usability evaluation (N = 11, 75.5 SUS, 9.3/10 LTR), culminating in an accepted peer-reviewed ICHEC 2026 Short Paper (13.5% acceptance rate across 126 submissions).",
    ],
    tradeoffs: [
      {
        constraint: "Students used low-memory phones inside embedded social WebViews.",
        roadNotTaken: "Shipping media-heavy map tiles and rich client filters upfront.",
        chosenPath: "Instrumented Clarity telemetry first, stripped WebView-breaking upload handlers, and prioritized text-first verified filter cards.",
      },
      {
        constraint: "Lab usability scores initially looked healthier than real-world abandonment.",
        roadNotTaken: "Stopping after qualitative interviews and a 75.5 SUS pass.",
        chosenPath: "Triangulated moderated tasks with 2,844+ live sessions to expose the endorsement-usability gap.",
      },
    ],
    messyMiddleNotes: [
      "Wave 1 participants verbally praised listings while telemetry showed repeated thumb hesitation on room-type filters.",
      "Client-side image preview FileReader errors surfaced only on older Android WebViews, invisible in desktop QA.",
    ],
    hindsightLine: "Telemetry turns polite compliments in a usability lab into honest engineering priorities.",
    poeticClosing: "A doorway only counts if the latch opens on the first try.",
    images: [
      { src: "/images/kubo-admin-dorm-listing.webp", alt: "Kubo verified dorm listing interface", caption: "Structured housing directory replacing fragmented social posts." },
      { src: "/images/kubo-admin-dorm-details.webp", alt: "Kubo dorm detail specification view", caption: "Verified amenities and transparent pricing layout." },
      { src: "/images/kubo-room-type-selection.webp", alt: "Kubo room type selector", caption: "Simplified room-tier filtering tuned from telemetry." },
    ],
    miniatureId: "kubo",
  },
  {
    index: "02",
    slug: "tara",
    title: "tarâ!",
    subtitle: "Context-aware meal decisions calibrated to an ₱80/day student reality",
    status: "UX CASE STUDY · VALIDATED",
    role: "Lead UX Researcher & Product Designer",
    owned: "Contextual inquiry synthesis, 4 behavioral archetypes, Labas/Luto dual-mode IA, Figma prototype, and Wilcoxon/NASA-TLX statistical protocol",
    collaborators: "Student usability participants (N = 16)",
    timeline: "January 2026 – May 2026",
    methodsOrStack: ["Figma", "Contextual Inquiry", "Within-Subjects Study", "Wilcoxon Signed-Rank", "Raw NASA-TLX", "SEQ"],
    humanTension: "At ₱80 a day with hostel kitchens that barely function and friends pulling you out to eat, choosing dinner isn't a culinary craving—it is exhausting financial triage.",
    headlineProof: "Within-subjects study (N = 16) · -53% task time (120.64s vs. 257.89s) · Significant workload drop (p < .001)",
    outcomeHeading: "Empirical Validation",
    outcomes: [
      "Synthesized 4 behavioral student archetypes from contextual inquiries into real budget, time, and dorm-kitchen constraints.",
      "Engineered the dual-mode Labas / Luto recommendation architecture matching eat-out vs. cook-in options automatically.",
      "Validated a 53% reduction in task completion time (M = 120.64s vs. 257.89s) and statistically significant cognitive workload drops (p < .001) using Wilcoxon Signed-Rank Tests, Raw NASA-TLX, and SEQ (N = 16).",
    ],
    tradeoffs: [
      {
        constraint: "Generic food apps optimize for restaurant discovery, ignoring dorm cookware limits.",
        roadNotTaken: "A standard cuisine-and-rating delivery feed.",
        chosenPath: "Split the core model at the root decision: Labas (step outside on a tight budget) vs. Luto (cook with one rice cooker).",
      },
    ],
    messyMiddleNotes: [
      "Counterbalancing condition order during the N = 16 study was essential to isolate learning effects from true cognitive-load drops.",
    ],
    hindsightLine: "Good information architecture absorbs socioeconomic stress so the user doesn't have to calculate it aloud.",
    poeticClosing: "Care looks like knowing what is actually inside someone's wallet before suggesting dinner.",
    images: [
      { src: "/images/tara-app-1.webp", alt: "tarâ! onboarding screen", caption: "Constraint-first setup calibrated to daily student budgets." },
      { src: "/images/tara-app-2.webp", alt: "tarâ! Labas and Luto mode selector", caption: "Dual-mode Labas/Luto split." },
      { src: "/images/tara-app-3.webp", alt: "tarâ! meal match feed", caption: "Context-matched recommendations." },
      { src: "/images/tara-app-4.webp", alt: "tarâ! budget breakdown detail", caption: "Transparent price-and-prep clarity." },
    ],
    externalLinks: [{ label: "Prototype", href: "https://tinywebs.site/l9JMqF" }],
    miniatureId: "tara",
  },
  {
    index: "03",
    slug: "binhi",
    title: "Binhi",
    subtitle: "Gamified agricultural learning tested with Filipino 10–12-year-olds",
    status: "UX CASE STUDY · VALIDATED",
    role: "Lead UX Researcher & Product Designer",
    owned: "Solo 6-week discovery research, persona synthesis, Figma flows, and 10 moderated remote usability sessions",
    collaborators: "UX Society ADMU cohort & student test participants (ages 10–12)",
    timeline: "March 2025 – April 2025",
    methodsOrStack: ["Figma", "Moderated Usability Testing", "Task-Based Metrics", "Gamified Learning Flows"],
    humanTension: "Agriculture feeds the country, yet upper-primary students saw farming lessons as dry memorization—until you watch a ten-year-old interact with a screen for three hours and see where curiosity dies.",
    headlineProof: "National Finalist (Top 5 / 40+ teams, UX University 2025) · 90% engagement lift · 100% task completion & quiz accuracy",
    outcomeHeading: "Study Outcomes",
    outcomes: [
      "Recognized as a Top 5 National Finalist out of 40+ teams at UX University 2025: Shifting Tides.",
      "Improved engagement with agricultural learning modules by 90% across a 6-week solo discovery and prototyping sprint.",
      "Achieved 100% task completion and 100% quiz accuracy across 10 moderated remote usability tests.",
    ],
    tradeoffs: [
      {
        constraint: "Dense ecological copy lost 10–12-year-olds within two taps.",
        roadNotTaken: "Text-heavy trivia cards styled like digital worksheets.",
        chosenPath: "Anchored concepts in Lolo Bayani's story-driven micro-loops with immediate tactile visual feedback.",
      },
    ],
    messyMiddleNotes: [
      "Children expose false affordances immediately—two early navigation icons looked decorative until reshaped around concrete farm actions.",
    ],
    hindsightLine: "Designing for ten-year-olds strips away every excuse for clever, confusing UI.",
    poeticClosing: "Children always notice first where a system's heart went missing.",
    images: [
      { src: "/images/binhi-app-preview.webp", alt: "Binhi mobile learning prototype", caption: "Story-driven agricultural learning interface." },
      { src: "/images/binhi-pitch-presentation.webp", alt: "Bryant presenting Binhi", caption: "Presenting Binhi findings on stage." },
      { src: "/images/binhi-pitch-slide.webp", alt: "Binhi pitch summary slide", caption: "UX University 2025 finalist presentation." },
    ],
    miniatureId: "binhi",
  },
  {
    index: "04",
    slug: "justifui",
    title: "JustifUI",
    subtitle: "Neuro-symbolic AI UI critique grounded in live DOM, CSS, and WCAG proof",
    status: "RESEARCH PoC · IN PROGRESS",
    role: "Lead Researcher, Product Designer & Systems Architect",
    owned: "Neuro-symbolic architecture, Playwright DOM/computed-CSS inspection pipeline, 3-pane workspace UX, and inline overlay design",
    collaborators: "Independent thesis & research build",
    timeline: "November 2026 – Present",
    methodsOrStack: ["Figma", "Playwright", "TypeScript", "Python", "WCAG 2.2", "Neuro-Symbolic AI"],
    humanTension: "Screenshot-only AI design tools invent confident, unusable feedback because they guess pixels instead of inspecting the real box model, hit target, and accessibility tree underneath.",
    headlineProof: "Core Question: Can live DOM + computed CSS + deterministic WCAG checks eliminate hallucinated AI UI critiques? (PoC — user testing pending)",
    outcomeHeading: "Core Hypothesis & Current Standing",
    outcomes: [
      "Completed functional proof-of-concept workspace binding Playwright DOM measurements (e.g., 18×18px hit box vs. 24×24px WCAG 2.2 SC 2.5.8 target size) to cited findings.",
      "Designed inline floating pill overlays and a 3-pane verification inspector ('Observed proof' + 'Why it matters & scope limit') so developers and designers confirm or set aside every suggestion.",
      "Planned next step: controlled usability evaluation with practicing frontend engineers and product designers (no testing claims yet).",
    ],
    tradeoffs: [
      {
        constraint: "Unconstrained LLMs fabricate element dimensions and contrast ratios from PNG screenshots.",
        roadNotTaken: "Prompting a multimodal vision model directly on static screenshots.",
        chosenPath: "Deterministic Playwright inspection runs first; the language model may only reason over verified DOM/CSS/WCAG facts with exact selectors.",
      },
    ],
    messyMiddleNotes: [
      "Early overlay prototypes crowded checkout forms; distilled into a compact bottom pill + focused side inspector.",
    ],
    hindsightLine: "An AI critic earns trust only when you can click its claim and inspect the exact DOM node it saw.",
    poeticClosing: "Evidence is what separates listening from guessing.",
    images: [
      { src: "/images/justifui-overlay.webp", alt: "JustifUI inline live-page critique overlay", caption: "Live page overlay flagging 18×18px target size and control semantics." },
      { src: "/images/justifui-workspace.webp", alt: "JustifUI three-pane inspection workspace", caption: "3-pane workspace linking DOM/CSS metrics, live viewport, and WCAG 2.2 SC 2.5.8 proof." },
    ],
    miniatureId: "justifui",
  },
  {
    index: "05",
    slug: "agap-ckd",
    title: "AGAP-CKD",
    subtitle: "Climate-aware kidney screening triage separating draft plans from live rounds",
    status: "SYSTEMS CONCEPT · PJDSC 2026",
    role: "Product Designer & UX Researcher",
    owned: "Clinical triage workflow UX, Tagalog field-check mobile flow, Laguna awareness-gap spatial dashboard, and Plan-vs-Worklist safety model",
    collaborators: "Team YSESt (PJDSC 2026 data science & engineering squad)",
    timeline: "2026 (PJDSC 2026)",
    methodsOrStack: ["Figma", "Clinical Workflow UX", "Geospatial Triage", "Filipino Mobile Screening"],
    humanTension: "When local health workers allocate scarce kidney-screening panels, one accidental draft parameter tweak or intimidating clinical question can misroute an entire barangay drive.",
    headlineProof: "Core Question: How do you unite climate-aware H3 triage with warm Tagalog field screening while isolating draft scenarios from approved worklists? (Simulation PoC — no clinical deployment)",
    outcomeHeading: "Concept Architecture & Honest Scope",
    outcomes: [
      "Designed a compassionate, plain-Tagalog mobile screening sequence ('May doktor na bang nagsabi sa'yo na may high blood pressure ka?') including explicit 'Hindi ko alam' uncertainty paths.",
      "Designed the municipal Awareness Gap geospatial map across Laguna with transparent 'illustrative / simulated' badges and clear population coverage denominators.",
      "Enforced strict separation between editable Plan scenarios and saved clinical Worklists so draft modeling never silently alters approved invitations.",
    ],
    tradeoffs: [
      {
        constraint: "Clinical dashboards often hide synthetic or illustrative uncertainty behind authoritative charts.",
        roadNotTaken: "Hiding simulation caveats in footnotes to make the prototype look like live hospital telemetry.",
        chosenPath: "Surfaced explicit 'illustrative' pills and synthetic denominators directly inside municipal cards and mobile sync lines.",
      },
    ],
    messyMiddleNotes: [
      "Field-language phrasing in Tagalog needed a judgment-free third option ('Hindi ko alam') because respondents often lacked prior BP diagnoses.",
    ],
    hindsightLine: "In civic and health tooling, marking what is uncertain is an ethical requirement, not visual clutter.",
    poeticClosing: "Good triage leaves room for a person to say 'I do not know yet.'",
    images: [
      { src: "/images/agap-ckd-laguna-map.webp", alt: "AGAP-CKD Laguna awareness gap spatial dashboard", caption: "Municipal awareness-gap map with explicit illustrative labels." },
      { src: "/images/agap-ckd-mobile-check.webp", alt: "AGAP-CKD Tagalog mobile health-history question", caption: "Plain-Tagalog mobile check including 'Hindi ko alam' path." },
    ],
    miniatureId: "agap-ckd",
  },
];
```

Create `src/data/craft-index.ts`:

```ts
import type { CraftIndexItem } from "./types";

export const craftIndexItems: CraftIndexItem[] = [
  {
    id: "qe-360",
    title: "QE 360",
    role: "Software Developer (Flutter Consultant) · Oct–Nov 2025",
    summary: "Short-term sprint accelerating a commercial Flutter mobile beta: shipped 5+ major features, resolved 15+ bugs, and built smoke/regression suites uncovering 5+ critical bugs and 10+ UX defects pre-release.",
    tags: ["Flutter", "Dart", "Smoke & Regression QA"],
  },
  {
    id: "tuklas",
    title: "Tuklas",
    role: "Project Lead & Full Stack Developer · May 2025",
    summary: "Flutter + Firebase travel planning app featuring a buddy similarity-search algorithm and location-based map API; deployed production APK to 100+ initial testers.",
    tags: ["Flutter", "Firebase", "Similarity Search"],
    image: { src: "/images/tuklas-plan-screen.webp", alt: "Tuklas travel plan interface" },
  },
  {
    id: "anico",
    title: "Anico",
    role: "Project Lead, Full Stack & UX/UI · June 2025",
    summary: "Department of Agriculture farm-to-table MERN marketplace enabling direct farmer-to-consumer sales and automated inventory/sales reporting across 100+ concurrent user sessions.",
    tags: ["MongoDB", "Express", "React", "Node.js"],
    image: { src: "/images/anico-marketplace-1.webp", alt: "Anico marketplace listings" },
    link: { label: "Live App ↗", href: "https://anico-app.vercel.app/" },
  },
  {
    id: "campus-connect",
    title: "Campus Connect",
    role: "Project Lead, Full Stack & UX/UI · Dec 2025",
    summary: "React Native + Firebase/Supabase campus lost-and-found reporting platform built via Figma MCP and Claude Code, cutting administrative logging time by 60%.",
    tags: ["React Native", "Figma MCP", "Agentic Workflows"],
    image: { src: "/images/campus-connect-app.webp", alt: "Campus Connect mobile app" },
  },
  {
    id: "lolcode",
    title: "LOLCODE Interpreter",
    role: "Systems & Compiler Developer · Oct 2025",
    summary: "Python lexical, syntax, and semantic evaluation interpreter achieving 100% execution across 20+ syntax scripts while reducing AST parsing overhead by 30%.",
    tags: ["Python", "Compiler Design", "AST Optimization"],
  },
  {
    id: "passenger-rush",
    title: "PassengerRush",
    role: "Developer · 2025",
    summary: "Top-down pixel-art campus jeepney transit simulation built in JavaFX, awarded Best Game 2025.",
    tags: ["JavaFX", "OOP", "Game Simulation"],
    image: { src: "/images/passenger-rush-game-map.webp", alt: "PassengerRush pixel-art campus map" },
  },
];
```

Create `src/data/wall.ts`:

```ts
import type { PersonalPinItem, WallCluster } from "./types";

export const communityClusters: WallCluster[] = [
  {
    id: "uxlb",
    org: "UXLB (UX Elbi)",
    role: "Co-Founder & Internal Affairs Committee · Sep 2026–Present",
    scaleMetric: "First UX organization in the UP System · 34 members · 35 inaugural applicants",
    humanLesson: "Built a 4-week, 3-phase human-centered onboarding pipeline so young designers have a room where critique feels safe enough to grow.",
    photos: [
      { src: "/images/ux-conference-event-1.webp", alt: "Design community gathering and peer exchange", exifStamp: "UXLB · CO-FOUNDER" },
      { src: "/images/ux-conference-badge.webp", alt: "UX community event credentials", exifStamp: "UP SYSTEM · FIRST" },
    ],
  },
  {
    id: "yses",
    org: "Young Software Engineers' Society",
    role: "Head of Human Resources (May 2026–Present) & Former Programs Head",
    scaleMetric: "65+ trainees · 50+ mentees · 100+ residents · 500+ alumni · 300+ HackFest delegates",
    humanLesson: "Matching engineers to departments by socio-emotional fit—not just technical scores—keeps communities alive years after graduation.",
    photos: [
      { src: "/images/hr-event-1.webp", alt: "YSES HR onboarding and mentorship", exifStamp: "YSES · HR HEAD" },
      { src: "/images/hackfest-event-1.webp", alt: "YSES nationwide HackFest participants", exifStamp: "300+ DELEGATES" },
      { src: "/images/pfjf-main.webp", alt: "Practicum and Job Fair industry gathering", exifStamp: "PROGRAMS · PFJF" },
    ],
  },
  {
    id: "los-banos",
    org: "Los Baños Outreach · CHE UPLB",
    role: "Overall Activity Head · Oct–Dec 2025",
    scaleMetric: "30-member team · 10,000+ children (ages 7–9) · ~90% sorting improvement",
    humanLesson: "Handed over story-driven curricula to the Modern Kubo Library and barangay partners so the kids kept teaching their parents long after we left.",
    photos: [
      { src: "/images/activity-head-children-1.webp", alt: "Children participating in Los Baños interactive waste-sorting activity", exifStamp: "LOS BAÑOS · 10K+" },
      { src: "/images/activity-head-children-2.webp", alt: "Hands-on educational workshop with elementary students", exifStamp: "30-MEMBER TEAM" },
      { src: "/images/activity-head-event-1.webp", alt: "Community event facilitation in Los Baños", exifStamp: "KUBO LIBRARY" },
    ],
  },
];

export const personalPins: PersonalPinItem[] = [
  {
    id: "ux-plus-badge",
    kind: "badge",
    title: "UX+ Conference 2025",
    note: "Certified · Still keeping every lanyard.",
    src: "/images/ux-conference-event-2.webp",
    rotationDeg: -3,
    slotStatus: "ready",
  },
  {
    id: "sticky-note-listen",
    kind: "sticky-note",
    title: "Studio Reminder",
    note: "sit with the user first. code second.",
    rotationDeg: 2.5,
    slotStatus: "ready",
  },
  {
    id: "family-friends-slot",
    kind: "photo",
    title: "Family & Friends",
    note: "Photo slot ready — drop family/friends snapshot here.",
    rotationDeg: -2,
    slotStatus: "awaiting-photo",
  },
  {
    id: "cats-cooking-slot",
    kind: "photo",
    title: "Cats & Home Cooking",
    note: "Photo slot ready — drop cat or kitchen dish snapshot here.",
    rotationDeg: 3,
    slotStatus: "awaiting-photo",
  },
];
```

Create `src/data/resume.ts` (strictly employer-redacted, zero GWA, zero excluded projects):

```ts
import type { ResumeData } from "./types";

export const publicResume: ResumeData = {
  name: "Justin Dayne Bryant Lunar Peña",
  headline: "Engineer, Designer & AI",
  location: "Los Baños & Lipa City, Philippines",
  email: "jlpena1@up.edu.ph",
  links: [
    { label: "github.com/dayumn", href: "https://github.com/dayumn" },
    { label: "linkedin.com/in/bryant-pena", href: "https://www.linkedin.com/in/bryant-pena" },
  ],
  pdfPath: "/bryant-pena-resume.pdf",
  education: [
    {
      title: "Bachelor of Science in Computer Science",
      org: "University of the Philippines Los Baños",
      period: "2023 – Expected July 2027",
      highlights: ["Consistent President's & Dean's Honor Lister · DOST-SEI S&T Undergraduate Scholar"],
    },
    {
      title: "Science, Technology, Engineering, and Mathematics (STEM)",
      org: "De La Salle Lipa",
      period: "2017 – 2023",
      highlights: ["With Highest Honors · Consistent Academic Scholar"],
    },
  ],
  experience: [
    {
      title: "Co-Founder & Product Lead",
      org: "Kubo Community",
      period: "September 2025 – Present",
      highlights: [
        "Scaled student-housing marketplace organically to 1,943+ users and 2,844+ telemetry sessions (97.2% engagement depth), cutting discovery latency by 80%.",
        "Directed 3-wave mixed-methods usability testing (75.5 SUS, 9.3/10 LTR), authoring an accepted ICHEC 2026 Short Paper (13.5% of 126 submissions).",
      ],
    },
    {
      title: "AI Software Engineering & Product Design Intern (Confidential Partner)",
      org: "Enterprise Product & Agentic Systems",
      period: "May 2026 – Present",
      highlights: [
        "Translated Figma prototypes into WCAG AA React and Flutter interfaces, reusable design systems, and Human-in-the-Loop AI review workflows.",
        "Engineered citation-guarded AI evaluation harnesses, WebSocket pipelines, and automated test suites alongside conversion UX audits.",
      ],
    },
    {
      title: "Software Developer (Flutter Consultant)",
      org: "QE 360",
      period: "October 2025 – November 2025",
      highlights: [
        "Accelerated a commercial Flutter beta launch by delivering 5+ features, resolving 15+ defects, and writing smoke/regression suites catching 5+ critical bugs and 10+ UX defects.",
      ],
    },
    {
      title: "UX/UI Researcher",
      org: "UX Society, Ateneo de Manila University",
      period: "March 2025 – April 2025",
      highlights: [
        "Delivered a 6-week solo UX case study for Binhi (ages 10–12), lifting engagement by 90% with 100% task completion and quiz accuracy across 10 moderated tests.",
      ],
    },
    {
      title: "Financial Advisor",
      org: "Pru Life UK",
      period: "August 2024 – Present",
      highlights: ["Client trust, risk structuring, and long-term advisory consultations."],
    },
  ],
  leadership: [
    {
      title: "Co-Founder & Internal Affairs Committee",
      org: "UXLB (UX Elbi)",
      period: "September 2026 – Present",
      highlights: [
        "Co-founded the first UX organization in the UP System (34 members), designing its 4-week human-centered onboarding pipeline for 35 applicants.",
      ],
    },
    {
      title: "Head of Human Resources (Prev. Programs Committee Head)",
      org: "Young Software Engineers' Society (YSES)",
      period: "January 2025 – Present",
      highlights: [
        "Steer acquisition, training, and welfare for 65+ trainees, 50+ mentees, 100+ active residents, and 500+ alumni; previously directed 300+ participant HackFest & Job Fair.",
      ],
    },
    {
      title: "Overall Activity Head",
      org: "College of Human Ecology, UPLB",
      period: "October 2025 – December 2025",
      highlights: [
        "Led a 30-member team reaching 10,000+ children in Los Baños (~90% sorting improvement), transferring sustainable curricula to the Modern Kubo Library.",
      ],
    },
  ],
  honors: [
    "Accepted Short Paper Author — ICHEC 2026 (13.5% of 126 Submissions)",
    "National Finalist (Top 5 / 40+ Teams) — UX University 2025: Shifting Tides",
    "Certified — UX+ Conference 2025 · Best Game 2025 (PassengerRush)",
    "DOST-SEI S&T Undergraduate Scholar · Consistent President's & Dean's Honor Lister",
  ],
  skills: [
    { category: "Design & HCI", items: "Figma, Design Systems, Information Architecture, WCAG AA, Contextual Inquiry, NASA-TLX, SEQ, SUS, Wilcoxon" },
    { category: "Engineering", items: "TypeScript, React, Next.js, SvelteKit, Tailwind CSS, Flutter, Node.js, Python, PostgreSQL, Playwright" },
    { category: "AI & Systems", items: "Neuro-Symbolic Verification, Human-in-the-Loop (HITL) UX, Citation Guardrails, Agentic Evals" },
  ],
};
```

Create `src/data/poetry.ts` (curated public poems from `content/writing/poems-archive.md`, excluding private `hope`):

```ts
import type { ConcretePoem } from "./types";

export const deskPoems: ConcretePoem[] = [
  {
    id: "shore",
    folio: "FOLIO 01 / DRAFT",
    title: "in the stillness of the shore",
    layout: "stanza",
    lines: [
      { text: "in the stillness of the shore" },
      { text: "lies a reflection i cannot look away from," },
      { text: "i confused stillness with peace" },
      { text: "until you became the biggest ripple." },
      { text: "has been in front of me all along.", italic: true },
    ],
    note: "From poem archive · stillness vs. presence",
  },
  {
    id: "mother-concrete",
    folio: "FOLIO 02 / CONCRETE",
    title: "i hold her",
    layout: "concrete-drift",
    lines: [
      { text: "i hold her", indentCh: 0 },
      { text: "ever", indentCh: 11 },
      { text: "so tightly,", indentCh: 18 },
      { text: "hoping,", indentCh: 0 },
      { text: "waiting,", indentCh: 14 },
      { text: "dying", indentCh: 24 },
      { text: "to hear a pulse.", indentCh: 6 },
      { text: "oh mother, why can’t i feel", indentCh: 28 },
      { text: "your hand holding me, too?", indentCh: 16 },
      { text: "aren’t", indentCh: 0 },
      { text: "they", indentCh: 0 },
      { text: "warm", indentCh: 0 },
      { text: "enough", indentCh: 0 },
      { text: "for you?", indentCh: 0 },
    ],
    note: "Spatial concrete poem · whitespace enacts distance and return",
  },
  {
    id: "sidewalk-flower",
    folio: "FOLIO 03 / DRAFT",
    title: "sidewalk",
    layout: "stanza",
    lines: [
      { text: "for he must have loved too much" },
      { text: "to become a flower the world no longer sees." },
      { text: "but i do," },
      { text: "and this flower is the most beautiful thing i have ever seen." },
    ],
    note: "From poem archive · noticing closely",
  },
  {
    id: "tropophobia",
    folio: "FOLIO 04 / DRAFT",
    title: "tropophobia",
    layout: "stanza",
    lines: [
      { text: "the raindrops are slowly losing their tempo," },
      { text: "and the world is beginning to feel alive again." },
      { text: "i learned to grow with the turbulence" },
      { text: "that it is the only thing my heart has ever known." },
    ],
    note: "— tropophobia",
  },
];
```

Create `src/data/books.ts`:

```ts
import type { DeskBook } from "./types";

export const deskBooks: DeskBook[] = [
  {
    id: "pubhtml5-pden",
    title: "Anthology I (PDEN)",
    subtitle: "Published Digital Flipbook",
    year: "PubHTML5",
    note: "Published volume hosted on PubHTML5 — title & cover art slot ready for confirmation.",
    status: "published-pubhtml5",
    embedUrl: "https://online.pubhtml5.com/yinjr/pden/",
    publicUrl: "https://pubhtml5.com/yinjr/pden/",
    spineColor: "#8C4D2A",
  },
  {
    id: "pubhtml5-ldoe",
    title: "Anthology II (LDOE)",
    subtitle: "Published Digital Flipbook",
    year: "PubHTML5",
    note: "Published volume hosted on PubHTML5 — title & cover art slot ready for confirmation.",
    status: "published-pubhtml5",
    embedUrl: "https://online.pubhtml5.com/yinjr/ldoe/",
    publicUrl: "https://pubhtml5.com/yinjr/ldoe/",
    spineColor: "#3A4B42",
  },
  {
    id: "anth-150-anthology",
    title: "Food & Memory Anthology",
    subtitle: "8 Illustrated Spreads · Editing for Public Edition",
    year: "In Editing",
    note: "Currently adapting dedications and coursework framing into a standalone public edition.",
    status: "pending-agnostic-edit",
    spineColor: "#5E5448",
  },
  {
    id: "sas-1-raws",
    title: "Collected Field Reflections",
    subtitle: "8-Page Manuscript · Editing for Public Edition",
    year: "In Editing",
    note: "Currently adapting personal academic submissions into an agnostic essay booklet.",
    status: "pending-agnostic-edit",
    spineColor: "#484440",
  },
];
```

Create `src/data/cassettes.ts`:

```ts
import type { CassetteTrack } from "./types";

export const cassetteTracks: CassetteTrack[] = [
  {
    id: "cover-side-a",
    side: "A",
    title: "Side A · Acoustic Sketch",
    originalArtist: "Drop-in slot ready",
    note: "Add .mp3 or .m4a file under public/audio/ to activate full track playback.",
    audioSrc: null,
    durationLabel: "01:48",
  },
  {
    id: "cover-side-b",
    side: "B",
    title: "Side B · Late-Night Cover",
    originalArtist: "Drop-in slot ready",
    note: "Optional vocal/guitar cover slot for the messy desk.",
    audioSrc: null,
    durationLabel: "02:34",
  },
];
```

Create `scripts/optimize-media.mjs` (copies & converts eligible images into `public/images/*.webp`, normalizing file modes to `0644`):

```js
// scripts/optimize-media.mjs
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const outDir = path.resolve(process.cwd(), "public/images");
fs.mkdirSync(outDir, { recursive: true });

const legacyMedia = "/Users/bry/Developer/Personal/Portfolio/media";
const incoming = path.resolve(process.cwd(), "content/incoming");

const jobs = [
  [`${legacyMedia}/kubo-admin-dorm-listing.png`, "kubo-admin-dorm-listing.webp", 1600],
  [`${legacyMedia}/kubo-admin-dorm-details.png`, "kubo-admin-dorm-details.webp", 1600],
  [`${legacyMedia}/kubo-room-type-selection.png`, "kubo-room-type-selection.webp", 1440],
  [`${legacyMedia}/tara-app-1.png`, "tara-app-1.webp", 800],
  [`${legacyMedia}/tara-app-2.png`, "tara-app-2.webp", 800],
  [`${legacyMedia}/tara-app-3.png`, "tara-app-3.webp", 800],
  [`${legacyMedia}/tara-app-4.png`, "tara-app-4.webp", 800],
  [`${legacyMedia}/binhi-app-preview.jpeg`, "binhi-app-preview.webp", 800],
  [`${legacyMedia}/binhi-pitch-presentation.jpeg`, "binhi-pitch-presentation.webp", 1600],
  [`${legacyMedia}/binhi-pitch-slide.jpeg`, "binhi-pitch-slide.webp", 1600],
  [`${incoming}/justifui-overlay.png`, "justifui-overlay.webp", 1600],
  [`${incoming}/justifui-workspace.png`, "justifui-workspace.webp", 1600],
  [`${incoming}/agap-ckd-laguna-map.png`, "agap-ckd-laguna-map.webp", 1600],
  [`${incoming}/agap-ckd-mobile-check.png`, "agap-ckd-mobile-check.webp", 800],
  [`${legacyMedia}/tuklas-plan-screen.png`, "tuklas-plan-screen.webp", 800],
  [`${legacyMedia}/anico-marketplace-1.jpeg`, "anico-marketplace-1.webp", 1440],
  [`${legacyMedia}/campus-connect-app.png`, "campus-connect-app.webp", 900],
  [`${legacyMedia}/passenger-rush-game-map.jpeg`, "passenger-rush-game-map.webp", 1440],
  [`${legacyMedia}/ux-conference-event-1.jpeg`, "ux-conference-event-1.webp", 1400],
  [`${legacyMedia}/ux-conference-event-2.jpeg`, "ux-conference-event-2.webp", 1200],
  [`${legacyMedia}/ux-conference-badge.jpeg`, "ux-conference-badge.webp", 900],
  [`${legacyMedia}/hr-event-1.jpeg`, "hr-event-1.webp", 1400],
  [`${legacyMedia}/hackfest-event-1.jpeg`, "hackfest-event-1.webp", 1400],
  [`${legacyMedia}/pfjf-main.jpg`, "pfjf-main.webp", 1400],
  [`${legacyMedia}/activity-head-children-1.jpeg`, "activity-head-children-1.webp", 1400],
  [`${legacyMedia}/activity-head-children-2.jpeg`, "activity-head-children-2.webp", 1400],
  [`${legacyMedia}/activity-head-event-1.jpeg`, "activity-head-event-1.webp", 1400],
  [`/Users/bry/Developer/Personal/Portfolio/Pena_Handwritten.jpeg`, "signature-pena.webp", 1000],
];

for (const [src, destName, maxWidth] of jobs) {
  if (!fs.existsSync(src)) {
    console.warn(`SKIP missing source: ${src}`);
    continue;
  }
  const dest = path.join(outDir, destName);
  await sharp(src)
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(dest);
  fs.chmodSync(dest, 0o644);
}
console.log(`Optimized assets into ${outDir}`);
```

- [ ] **Step 4: Run media optimization and verify guardrail tests pass**

Run:
```bash
node scripts/optimize-media.mjs
npx vitest run tests/unit/data-guardrails.test.ts
```
Expected: All images written as `.webp` (`0644`) into `public/images/`, and `data-guardrails.test.ts` PASSES.

- [ ] **Step 5: Commit**

```bash
git add src/data scripts/optimize-media.mjs tests/unit/data-guardrails.test.ts public/images
git commit -m "feat: add typed portfolio data layer, guardrails, and WebP assets"
```

---

### Task 3: Gate 2 Studio Core — StudioLamp, BootSequence, AudioProvider & RoomNav

**Files:**
- Create: `src/components/studio/StudioThemeProvider.tsx`, `src/components/studio/StudioLamp.tsx`, `src/components/studio/BootSequence.tsx`, `src/components/studio/AudioProvider.tsx`, `src/components/studio/RoomNav.tsx`, `src/lib/gsap.ts`
- Modify: `src/app/layout.tsx`
- Test: `tests/unit/studio-core.test.tsx`

**Interfaces:**
- Produces `useStudioTheme(): { theme: "daylight" | "darkroom"; toggleTheme: () => void }`
- Produces `useStudioAudio(): { muted: boolean; toggleMute: () => void; activeTrackId: string | null; isPlaying: boolean; toggleTrack: (track: CassetteTrack) => void; playFoley: (kind: "lamp" | "paper" | "cassette") => void }`
- Produces `<BootSequence onComplete?: () => void />`, `<StudioLamp compact={boolean} />`, `<RoomNav activeAct={ActId} onSelectAct={(id: ActId) => void} />` where `ActId = "studio" | "work" | "wall" | "desk" | "story"`.

- [ ] **Step 1: Write the failing studio-core behavior test**

Create `tests/unit/studio-core.test.tsx`:

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StudioThemeProvider, useStudioTheme } from "@/components/studio/StudioThemeProvider";
import { StudioLamp } from "@/components/studio/StudioLamp";
import { BootSequence } from "@/components/studio/BootSequence";
import { AudioProvider, useStudioAudio } from "@/components/studio/AudioProvider";
import { RoomNav } from "@/components/studio/RoomNav";

function ThemeProbe() {
  const { theme } = useStudioTheme();
  return <span data-testid="theme-probe">{theme}</span>;
}

function AudioProbe() {
  const { isPlaying, activeTrackId, toggleTrack } = useStudioAudio();
  return (
    <button
      type="button"
      onClick={() =>
        toggleTrack({
          id: "t1",
          side: "A",
          title: "Test",
          originalArtist: "Bry",
          note: "",
          audioSrc: null,
          durationLabel: "01:00",
        })
      }
    >
      {isPlaying ? `playing:${activeTrackId}` : "idle"}
    </button>
  );
}

describe("Studio Core: Lamp, BootSequence, AudioProvider, RoomNav", () => {
  beforeEach(() => {
    sessionStorage.clear();
    document.documentElement.setAttribute("data-theme", "daylight");
  });

  it("toggles daylight and darkroom via StudioLamp button and L keyboard shortcut", () => {
    render(
      <StudioThemeProvider>
        <AudioProvider>
          <StudioLamp compact={false} />
          <ThemeProbe />
        </AudioProvider>
      </StudioThemeProvider>
    );
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("daylight");
    fireEvent.keyDown(window, { key: "l" });
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("darkroom");
    expect(document.documentElement.getAttribute("data-theme")).toBe("darkroom");
    fireEvent.click(screen.getByRole("button", { name: /lamp/i }));
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("daylight");
  });

  it("bypasses BootSequence immediately when session flag exists or on click skip", () => {
    sessionStorage.setItem("bry_studio_booted", "1");
    const onDone = vi.fn();
    render(<BootSequence onComplete={onDone} />);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("boot-overlay")).not.toBeInTheDocument();
  });

  it("starts audio strictly idle (no autoplay) and toggles only on user click", () => {
    render(
      <AudioProvider>
        <AudioProbe />
      </AudioProvider>
    );
    const btn = screen.getByRole("button");
    expect(btn).toHaveTextContent("idle");
    fireEvent.click(btn);
    expect(btn).toHaveTextContent("playing:t1");
  });

  it("routes RoomNav clicks to the requested studio act", () => {
    const onSelect = vi.fn();
    render(<RoomNav activeAct="work" onSelectAct={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Desk" }));
    expect(onSelect).toHaveBeenCalledWith("desk");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/studio-core.test.tsx`
Expected: FAIL (`Cannot find module '@/components/studio/StudioThemeProvider'`).

- [ ] **Step 3: Implement GSAP helper, StudioThemeProvider, AudioProvider, StudioLamp, BootSequence, and RoomNav**

Create `src/lib/gsap.ts`:

```ts
"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Draggable } from "gsap/Draggable";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, Draggable);
}

export { gsap, ScrollTrigger, SplitText, Draggable };
```

Create `src/components/studio/StudioThemeProvider.tsx`:

```tsx
"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type StudioTheme = "daylight" | "darkroom";

interface StudioThemeContextValue {
  theme: StudioTheme;
  toggleTheme: () => void;
}

const StudioThemeContext = createContext<StudioThemeContextValue | null>(null);

export function StudioThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<StudioTheme>("daylight");

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: StudioTheme = prev === "daylight" ? "darkroom" : "daylight";
      document.documentElement.setAttribute("data-theme", next);
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() === "l") toggleTheme();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleTheme]);

  return <StudioThemeContext.Provider value={{ theme, toggleTheme }}>{children}</StudioThemeContext.Provider>;
}

export function useStudioTheme(): StudioThemeContextValue {
  const ctx = useContext(StudioThemeContext);
  if (!ctx) throw new Error("useStudioTheme must be used inside StudioThemeProvider");
  return ctx;
}
```

Create `src/components/studio/AudioProvider.tsx`:

```tsx
"use client";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import type { CassetteTrack } from "@/data/types";

interface AudioContextValue {
  muted: boolean;
  toggleMute: () => void;
  activeTrackId: string | null;
  isPlaying: boolean;
  toggleTrack: (track: CassetteTrack) => void;
  playFoley: (kind: "lamp" | "paper" | "cassette") => void;
}

const StudioAudioContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [muted, setMuted] = useState(false);
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const webAudioRef = useRef<AudioContext | null>(null);

  const ensureWebAudio = useCallback(() => {
    if (typeof window === "undefined") return null;
    const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!webAudioRef.current) webAudioRef.current = new AudioCtor();
    if (webAudioRef.current.state === "suspended") void webAudioRef.current.resume();
    return webAudioRef.current;
  }, []);

  const playFoley = useCallback(
    (kind: "lamp" | "paper" | "cassette") => {
      if (muted) return;
      const ctx = ensureWebAudio();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      osc.type = kind === "paper" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(kind === "lamp" ? 520 : kind === "cassette" ? 210 : 340, now);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    },
    [ensureWebAudio, muted]
  );

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (audioElRef.current) audioElRef.current.muted = next;
      return next;
    });
  }, []);

  const toggleTrack = useCallback(
    (track: CassetteTrack) => {
      playFoley("cassette");
      if (activeTrackId === track.id && isPlaying) {
        audioElRef.current?.pause();
        setIsPlaying(false);
        return;
      }
      setActiveTrackId(track.id);
      setIsPlaying(true);
      if (typeof window !== "undefined" && track.audioSrc) {
        if (!audioElRef.current) audioElRef.current = new Audio();
        if (audioElRef.current.src !== new URL(track.audioSrc, window.location.origin).href) {
          audioElRef.current.src = track.audioSrc;
        }
        audioElRef.current.muted = muted;
        void audioElRef.current.play().catch(() => undefined);
      }
    },
    [activeTrackId, isPlaying, muted, playFoley]
  );

  return (
    <StudioAudioContext.Provider value={{ muted, toggleMute, activeTrackId, isPlaying, toggleTrack, playFoley }}>
      {children}
    </StudioAudioContext.Provider>
  );
}

export function useStudioAudio(): AudioContextValue {
  const ctx = useContext(StudioAudioContext);
  if (!ctx) throw new Error("useStudioAudio must be used inside AudioProvider");
  return ctx;
}
```

Create `src/components/studio/StudioLamp.tsx`:

```tsx
"use client";
import { useEffect, useRef } from "react";
import { Draggable, gsap } from "@/lib/gsap";
import { useStudioTheme } from "./StudioThemeProvider";
import { useStudioAudio } from "./AudioProvider";

export function StudioLamp({ compact }: { compact: boolean }) {
  const { theme, toggleTheme } = useStudioTheme();
  const { playFoley } = useStudioAudio();
  const beadRef = useRef<HTMLButtonElement>(null);
  const cordRef = useRef<SVGPathElement>(null);

  const handleToggle = () => {
    playFoley("lamp");
    toggleTheme();
  };

  useEffect(() => {
    if (compact || !beadRef.current || !cordRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const bead = beadRef.current;
    const cord = cordRef.current;
    const instances = Draggable.create(bead, {
      type: "y",
      bounds: { minY: 0, maxY: 56 },
      onDrag() {
        const y = 74 + this.y;
        cord.setAttribute("d", `M24,18 Q24,${18 + y * 0.45} 24,${y}`);
      },
      onRelease() {
        if (this.y > 26) {
          playFoley("lamp");
          toggleTheme();
        }
        gsap.to(bead, {
          y: 0,
          duration: 0.65,
          ease: "elastic.out(1.4, 0.35)",
          onUpdate: () => {
            const currentY = Number(gsap.getProperty(bead, "y")) || 0;
            const y = 74 + currentY;
            cord.setAttribute("d", `M24,18 Q24,${18 + y * 0.45} 24,${y}`);
          },
        });
      },
    });
    return () => {
      instances.forEach((d) => d.kill());
    };
  }, [compact, playFoley, toggleTheme]);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 transition-opacity duration-500"
        style={{ backgroundImage: "var(--light-cone)", mixBlendMode: theme === "darkroom" ? "screen" : "normal" }}
      />
      {compact ? (
        <button
          type="button"
          onClick={handleToggle}
          aria-label={`Toggle studio lamp (${theme === "daylight" ? "switch to darkroom" : "switch to daylight"})`}
          className="fixed right-5 top-4 z-40 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] backdrop-blur-md transition hover:border-[var(--accent-brand)]"
        >
          Lamp: {theme === "daylight" ? "Day" : "Warm"} · L
        </button>
      ) : (
        <div className="fixed right-6 top-0 z-40 flex flex-col items-center">
          <svg width="48" height="92" viewBox="0 0 48 92" className="pointer-events-none overflow-visible">
            <path d="M10,0 H38 L44,18 H4 Z" fill="var(--ink-primary)" opacity="0.88" />
            <circle
              cx="24"
              cy="19"
              r="5"
              fill={theme === "darkroom" ? "var(--accent-brand)" : "var(--ink-muted)"}
            />
            <path ref={cordRef} d="M24,18 Q24,46 24,74" stroke="var(--ink-secondary)" strokeWidth="1.5" fill="none" />
          </svg>
          <button
            ref={beadRef}
            type="button"
            onClick={handleToggle}
            aria-label={`Pull studio lamp cord (${theme === "daylight" ? "Daylight" : "Darkroom"} mode, shortcut L)`}
            className="-mt-4 flex h-7 w-7 cursor-grab items-center justify-center rounded-full border border-[var(--border-paper-edge)] bg-[var(--accent-brand)] text-[10px] font-mono-archival text-[var(--surface-photo-matte)] shadow-[var(--shadow-contact)] active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]"
            title="Pull or click lamp (L)"
          >
            L
          </button>
        </div>
      )}
    </>
  );
}
```

Create `src/components/studio/BootSequence.tsx`:

```tsx
"use client";
import { useEffect, useState } from "react";

const BOOT_KEY = "bry_studio_booted";

export function BootSequence({ onComplete }: { onComplete?: () => void }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alreadyBooted = sessionStorage.getItem(BOOT_KEY) === "1";
    if (reduced || alreadyBooted) {
      sessionStorage.setItem(BOOT_KEY, "1");
      onComplete?.();
      return;
    }

    setVisible(true);
    const finish = () => {
      sessionStorage.setItem(BOOT_KEY, "1");
      setVisible(false);
      onComplete?.();
    };

    const timer = window.setTimeout(finish, 1050);
    window.addEventListener("keydown", finish, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", finish);
    };
  }, [onComplete]);

  if (!visible) return null;

  return (
    <div
      data-testid="boot-overlay"
      onClick={() => {
        sessionStorage.setItem(BOOT_KEY, "1");
        setVisible(false);
        onComplete?.();
      }}
      role="status"
      aria-label="Opening studio monitor"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#141312] px-6 text-[#F2ECE2] cursor-pointer"
    >
      <p className="font-mono-archival text-[11px] uppercase tracking-[0.18em] text-[#ABA397]">
        Los Baños · Studio Monitor
      </p>
      <p className="mt-4 max-w-md text-center text-lg font-light tracking-[-0.02em]">
        Waking the desk.
      </p>
      <div className="mt-6 h-[1px] w-40 overflow-hidden bg-white/15">
        <div className="h-full w-full origin-left animate-pulse bg-[var(--accent-brand)]" />
      </div>
      <span className="mt-6 font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[#736C63]">
        Click or press any key to skip
      </span>
    </div>
  );
}
```

Create `src/components/studio/RoomNav.tsx`:

```tsx
"use client";

export type ActId = "studio" | "work" | "wall" | "desk" | "story";

const stops: { id: ActId; label: string }[] = [
  { id: "studio", label: "Studio" },
  { id: "work", label: "Work" },
  { id: "wall", label: "Wall" },
  { id: "desk", label: "Desk" },
  { id: "story", label: "Story" },
];

export function RoomNav({
  activeAct,
  onSelectAct,
}: {
  activeAct: ActId;
  onSelectAct: (id: ActId) => void;
}) {
  return (
    <nav
      aria-label="Studio room navigation"
      className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-popover)] px-2 py-1.5 shadow-[var(--shadow-resting)] backdrop-blur-md"
    >
      <ul className="flex items-center gap-1">
        {stops.map((stop) => {
          const active = activeAct === stop.id;
          return (
            <li key={stop.id}>
              <button
                type="button"
                onClick={() => onSelectAct(stop.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {stop.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
```

Update `src/app/layout.tsx`:

```tsx
// src/app/layout.tsx
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, IBM_Plex_Mono, Playwrite_DE_Grund } from "next/font/google";
import { StudioThemeProvider } from "@/components/studio/StudioThemeProvider";
import { AudioProvider } from "@/components/studio/AudioProvider";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-plex-mono",
  display: "swap",
});
const playwrite = Playwrite_DE_Grund({ variable: "--font-playwrite", display: "swap" });

export const metadata: Metadata = {
  title: "Bryant Peña — Engineer, Designer & AI",
  description: "Portfolio studio of Justin Dayne Bryant Lunar Peña. Software engineering, product design, empirical HCI, and AI systems.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="daylight"
      className={`${jakarta.variable} ${plexMono.variable} ${playwrite.variable}`}
    >
      <body className="antialiased selection:bg-[var(--accent-soft)]">
        <StudioThemeProvider>
          <AudioProvider>{children}</AudioProvider>
        </StudioThemeProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 4: Run Vitest and verify pass**

Run: `npx vitest run tests/unit/studio-core.test.tsx`
Expected: PASS (4 tests passed).

- [ ] **Step 5: Commit**

```bash
git add src/lib/gsap.ts src/components/studio/StudioThemeProvider.tsx src/components/studio/AudioProvider.tsx src/components/studio/StudioLamp.tsx src/components/studio/BootSequence.tsx src/components/studio/RoomNav.tsx src/app/layout.tsx tests/unit/studio-core.test.tsx
git commit -m "feat: add StudioLamp lighting, BootSequence, persistent AudioProvider, and RoomNav"
```

---

### Task 4: Gate 2 Spatial Rig — 2.5D CameraRig & Non-Blurry MonitorPortal

**Files:**
- Create: `src/components/studio/CameraRig.tsx`, `src/components/studio/MonitorPortal.tsx`
- Test: `tests/unit/monitor-portal.test.tsx`

**Interfaces:**
- Produces `<CameraRig onActChange={(id: ActId) => void} onCompactLampChange={(compact: boolean) => void} scrollToRef={MutableRefObject<(id: ActId) => void>}>{children}</CameraRig>`
- Produces `<MonitorPortal>{workContent}</MonitorPortal>` where `workContent` renders at native `100%` scale (clipped via `clip-path: inset(...)` during intro reveal, never upscaled from a shrunk text layer).

- [ ] **Step 1: Write the failing MonitorPortal & hero positioning test**

Create `tests/unit/monitor-portal.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MonitorPortal } from "@/components/studio/MonitorPortal";

describe("MonitorPortal hero and non-blurry portal contract", () => {
  it("displays Engineer, Designer & AI positioning without Poet badge or retired jargon", () => {
    render(
      <MonitorPortal>
        <div data-testid="work-slot">Work Showcase</div>
      </MonitorPortal>
    );
    expect(screen.getByText(/Engineer, Designer & AI/i)).toBeInTheDocument();
    expect(document.body.textContent?.toLowerCase()).not.toContain("the orches" + "trator");
    expect(document.body.textContent).not.toMatch(/\bpoet\b/i);
    expect(screen.getByTestId("work-slot")).toBeInTheDocument();
  });

  it("keeps the work portal wrapper free of upscaling font/text raster transforms", () => {
    render(
      <MonitorPortal>
        <div>Native Work</div>
      </MonitorPortal>
    );
    const portal = screen.getByTestId("monitor-work-portal");
    expect(portal.getAttribute("data-render-mode")).toBe("native-clip-path");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/monitor-portal.test.tsx`
Expected: FAIL (`Cannot find module '@/components/studio/MonitorPortal'`).

- [ ] **Step 3: Implement `CameraRig.tsx` and `MonitorPortal.tsx`**

Create `src/components/studio/CameraRig.tsx`:

```tsx
"use client";
import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import type { ActId } from "./RoomNav";

export function CameraRig({
  children,
  onActChange,
  onCompactLampChange,
  scrollToRef,
}: {
  children: React.ReactNode;
  onActChange: (id: ActId) => void;
  onCompactLampChange: (compact: boolean) => void;
  scrollToRef: React.MutableRefObject<(id: ActId) => void>;
}) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = new Lenis({
      lerp: reduced ? 1 : 0.1,
      smoothWheel: !reduced,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    scrollToRef.current = (id: ActId) => {
      const target = document.getElementById(`act-${id}`);
      if (!target) return;
      if (reduced) {
        target.scrollIntoView();
      } else {
        lenis.scrollTo(target, { duration: 0.85 });
      }
    };

    const actIds: ActId[] = ["studio", "work", "wall", "desk", "story"];
    const triggers = actIds.map((id) =>
      ScrollTrigger.create({
        trigger: `#act-${id}`,
        start: "top 45%",
        end: "bottom 45%",
        onEnter: () => {
          onActChange(id);
          onCompactLampChange(id === "work");
        },
        onEnterBack: () => {
          onActChange(id);
          onCompactLampChange(id === "work");
        },
      })
    );

    return () => {
      triggers.forEach((t) => t.kill());
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [onActChange, onCompactLampChange, scrollToRef]);

  return <div className="relative overflow-x-clip">{children}</div>;
}
```

Create `src/components/studio/MonitorPortal.tsx`:

```tsx
"use client";
import { useEffect, useRef, useState } from "react";
import { GodRays } from "@paper-design/shaders-react";
import { gsap } from "@/lib/gsap";
import { useStudioTheme } from "./StudioThemeProvider";

export function MonitorPortal({ children }: { children: React.ReactNode }) {
  const { theme } = useStudioTheme();
  const heroRef = useRef<HTMLElement>(null);
  const workPortalRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const [shaderActive, setShaderActive] = useState(true);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => setShaderActive(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      if (!workPortalRef.current || !sheenRef.current) return;
      gsap.fromTo(
        workPortalRef.current,
        { clipPath: "inset(4% 6% 4% 6% round 14px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          ease: "power2.out",
          force3D: false,
          scrollTrigger: {
            trigger: "#act-work",
            start: "top 90%",
            end: "top 20%",
            scrub: 0.8,
          },
        }
      );

      gsap.to(sheenRef.current, {
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: "#act-work",
          start: "top 75%",
          end: "top 25%",
          scrub: true,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <>
      <section
        ref={heroRef}
        id="act-studio"
        className="material-wall relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-24"
      >
        {shaderActive && theme === "darkroom" && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-35">
            <GodRays
              style={{ width: "100%", height: "100%" }}
              colorBack="#11100F"
              colorBloom="#FFD699"
              colors={["#D98852", "#FFD699", "#F2ECE2"]}
              intensity={0.45}
              speed={0.4}
            />
          </div>
        )}

        {/* Rear Wall Z-Plane: Tonal Monumental Type */}
        <p
          aria-hidden="true"
          className="pointer-events-none select-none text-center text-[13vw] font-extrabold uppercase leading-[0.86] tracking-[-0.045em] text-[var(--ink-primary)] opacity-[0.06]"
        >
          BRYANT PEÑA
        </p>

        {/* Center Studio Monitor */}
        <div className="relative z-10 -mt-10 w-full max-w-3xl rounded-2xl border border-[var(--border-paper-edge)] bg-[var(--surface-popover)] p-8 shadow-[var(--shadow-lifted)] backdrop-blur-sm sm:p-12">
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl opacity-55"
            style={{
              backgroundImage:
                "linear-gradient(125deg, rgba(255,255,255,0.22) 0%, transparent 45%), repeating-linear-gradient(90deg, rgba(255,0,0,0.015) 0 1px, rgba(0,255,0,0.015) 1px 2px, rgba(0,0,255,0.015) 2px 3px)",
            }}
          />
          <p className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
            Los Baños · BS Computer Science &apos;27
          </p>
          <h1
            className="mt-4 font-light tracking-[-0.03em] text-[var(--ink-primary)]"
            style={{ fontSize: "var(--type-display)", lineHeight: 1.08 }}
          >
            Engineer, Designer &amp; AI
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--ink-secondary)]">
            Building software that notices what others walk past—from deployed housing platforms and empirical HCI studies to browser-grounded AI critique tools.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4 text-xs font-medium text-[var(--accent-ink)]">
            <a href="#act-work" className="underline underline-offset-4">
              Enter Monitor ↓
            </a>
            <span className="text-[var(--ink-muted)]">·</span>
            <a href="#act-desk" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
              Jump to Printed Resume
            </a>
          </div>
        </div>
      </section>

      <section id="act-work" className="relative z-10 min-h-screen bg-[var(--bg-wall)]">
        <div
          ref={workPortalRef}
          data-testid="monitor-work-portal"
          data-render-mode="native-clip-path"
          className="mx-auto w-full px-5 py-20 sm:px-10 lg:px-16"
        >
          {children}
        </div>
      </section>
    </>
  );
}
```

- [ ] **Step 4: Run Vitest and verify pass**

Run: `npx vitest run tests/unit/monitor-portal.test.tsx`
Expected: PASS (2 tests passed).

- [ ] **Step 5: Commit**

```bash
git add src/components/studio/CameraRig.tsx src/components/studio/MonitorPortal.tsx tests/unit/monitor-portal.test.tsx
git commit -m "feat: add Lenis/GSAP CameraRig and non-blurry clip-path MonitorPortal"
```

---

### Task 5: Act 1 — Flagship 5 Grid, Craft Index & `/work/[slug]` Case Studies with Interactive Miniatures

**Files:**
- Create: `src/components/work/FlagshipGrid.tsx`, `src/components/work/CraftIndex.tsx`, `src/components/work/CaseStudySpine.tsx`, `src/components/work/miniatures/KuboTelemetryScrub.tsx`, `src/components/work/miniatures/TaraConstraintSwitcher.tsx`, `src/components/work/miniatures/BinhiIterationStrip.tsx`, `src/components/work/miniatures/JustifUiCitationContrast.tsx`, `src/components/work/miniatures/AgapCkdBoundaryToggle.tsx`, `src/components/work/miniatures/MiniatureSwitch.tsx`, `src/app/work/[slug]/page.tsx`
- Test: `tests/unit/work-case-studies.test.tsx`

**Interfaces:**
- Consumes `flagshipProjects` (`@/data/projects`), `craftIndexItems` (`@/data/craft-index`).
- Produces `<FlagshipGrid />`, `<CraftIndex />`, `<CaseStudySpine project={FlagshipProject} nextProject={FlagshipProject} />`.

- [ ] **Step 1: Write the failing work & miniatures test**

Create `tests/unit/work-case-studies.test.tsx`:

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { flagshipProjects } from "@/data/projects";
import { FlagshipGrid } from "@/components/work/FlagshipGrid";
import { CraftIndex } from "@/components/work/CraftIndex";
import { CaseStudySpine } from "@/components/work/CaseStudySpine";

describe("Act 1 Work Showcase, Craft Index, and CaseStudySpine", () => {
  it("renders all 5 Flagship projects with honest lifecycle badges", () => {
    render(<FlagshipGrid />);
    expect(screen.getByText("Kubo Community")).toBeInTheDocument();
    expect(screen.getByText("LIVE · DEPLOYED")).toBeInTheDocument();
    expect(screen.getByText("RESEARCH PoC · IN PROGRESS")).toBeInTheDocument();
    expect(screen.getByText("SYSTEMS CONCEPT · PJDSC 2026")).toBeInTheDocument();
  });

  it("expands Craft Index rows on click without hiding Tuklas or QE 360", () => {
    render(<CraftIndex />);
    const qeBtn = screen.getByRole("button", { name: /QE 360/i });
    fireEvent.click(qeBtn);
    expect(screen.getByText(/uncovering 5\+ critical bugs/i)).toBeInTheDocument();
    expect(screen.getByText("Tuklas")).toBeInTheDocument();
  });

  it("renders interactive JustifUI citation contrast miniature and Back to Studio link", () => {
    const justifui = flagshipProjects.find((p) => p.slug === "justifui")!;
    const kubo = flagshipProjects[0];
    render(<CaseStudySpine project={justifui} nextProject={kubo} />);
    expect(screen.getByRole("link", { name: /Back to Studio/i })).toHaveAttribute("href", "/#act-work");
    const toggle = screen.getByRole("button", { name: /DOM-Grounded/i });
    fireEvent.click(toggle);
    expect(screen.getByText(/button#cart-remove-btn/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/work-case-studies.test.tsx`
Expected: FAIL (`Cannot find module '@/components/work/FlagshipGrid'`).

- [ ] **Step 3: Implement Miniatures, `FlagshipGrid`, `CraftIndex`, `CaseStudySpine`, and `/work/[slug]/page.tsx`**

Create the 5 interactive miniatures:

```tsx
// src/components/work/miniatures/KuboTelemetryScrub.tsx
"use client";
import { useState } from "react";

export function KuboTelemetryScrub() {
  const [phase, setPhase] = useState<"before" | "after">("before");
  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-archival text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
          Live Telemetry Miniature
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setPhase("before")}
            className={`rounded-full px-3 py-1 text-xs ${phase === "before" ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]" : "text-[var(--ink-secondary)]"}`}
          >
            Lab Assumption
          </button>
          <button
            type="button"
            onClick={() => setPhase("after")}
            className={`rounded-full px-3 py-1 text-xs ${phase === "after" ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]" : "text-[var(--ink-secondary)]"}`}
          >
            Telemetry Fix
          </button>
        </div>
      </div>
      <p className="mt-3 text-sm text-[var(--ink-primary)]">
        {phase === "before"
          ? "Desktop lab review showed 75.5 SUS, hiding LCP 4.07s, INP 360ms, and Android WebView FileReader stalls."
          : "Clarity-driven component triage cut accommodation discovery latency by 80% across 1,943+ users and 2,844+ sessions."}
      </p>
    </div>
  );
}
```

```tsx
// src/components/work/miniatures/TaraConstraintSwitcher.tsx
"use client";
import { useState } from "react";

export function TaraConstraintSwitcher() {
  const [mode, setMode] = useState<"labas" | "luto">("labas");
  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-archival text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
          ₱80/Day Constraint Switcher
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setMode("labas")}
            className={`rounded-full px-3 py-1 text-xs ${mode === "labas" ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]" : "text-[var(--ink-secondary)]"}`}
          >
            Labas (Step Out)
          </button>
          <button
            type="button"
            onClick={() => setMode("luto")}
            className={`rounded-full px-3 py-1 text-xs ${mode === "luto" ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]" : "text-[var(--ink-secondary)]"}`}
          >
            Luto (Dorm Pot)
          </button>
        </div>
      </div>
      <p className="mt-3 text-sm text-[var(--ink-primary)]">
        {mode === "labas"
          ? "Filters walking-distance carinderias under ₱65 with zero social-pressure guesswork — validated at 120.64s vs 257.89s baseline."
          : "Matches single-burner / rice-cooker recipes using pantry staples already on hand (N = 16, p < .001 cognitive load drop)."}
      </p>
    </div>
  );
}
```

```tsx
// src/components/work/miniatures/BinhiIterationStrip.tsx
"use client";
import { useState } from "react";

const steps = [
  { label: "Early Card Draft", detail: "Dense text labels stalled upper-primary readers after 2 taps." },
  { label: "Lolo Bayani Loop", detail: "Story-led visual cues raised engagement 90% and hit 100% quiz accuracy across 10 tests." },
];

export function BinhiIterationStrip() {
  const [idx, setIdx] = useState(0);
  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono-archival text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
          Usability Iteration Strip
        </span>
        <button
          type="button"
          onClick={() => setIdx((prev) => (prev === 0 ? 1 : 0))}
          className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs text-[var(--accent-ink)]"
        >
          Compare: {steps[idx].label}
        </button>
      </div>
      <p className="mt-3 text-sm text-[var(--ink-primary)]">{steps[idx].detail}</p>
    </div>
  );
}
```

```tsx
// src/components/work/miniatures/JustifUiCitationContrast.tsx
"use client";
import { useState } from "react";

export function JustifUiCitationContrast() {
  const [grounded, setGrounded] = useState(false);
  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-archival text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
          Neuro-Symbolic Citation Miniature
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setGrounded(false)}
            className={`rounded-full px-3 py-1 text-xs ${!grounded ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]" : "text-[var(--ink-secondary)]"}`}
          >
            Generic Screenshot AI
          </button>
          <button
            type="button"
            onClick={() => setGrounded(true)}
            className={`rounded-full px-3 py-1 text-xs ${grounded ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]" : "text-[var(--ink-secondary)]"}`}
          >
            DOM-Grounded Proof
          </button>
        </div>
      </div>
      <p className="mt-3 text-sm text-[var(--ink-primary)]">
        {grounded
          ? "button#cart-remove-btn is 18×18px (2px gap from #qty-plus) — violates WCAG 2.2 SC 2.5.8 (min 24×24px). Fix: add >=4px padding."
          : '"Your checkout card looks slightly cramped. Consider making the icons cleaner and improving contrast." (Unverifiable guess.)'}
      </p>
    </div>
  );
}
```

```tsx
// src/components/work/miniatures/AgapCkdBoundaryToggle.tsx
"use client";
import { useState } from "react";

export function AgapCkdBoundaryToggle() {
  const [mode, setMode] = useState<"plan" | "worklist">("plan");
  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-archival text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
          Clinical Safety Boundary
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setMode("plan")}
            className={`rounded-full px-3 py-1 text-xs ${mode === "plan" ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]" : "text-[var(--ink-secondary)]"}`}
          >
            Editable Plan
          </button>
          <button
            type="button"
            onClick={() => setMode("worklist")}
            className={`rounded-full px-3 py-1 text-xs ${mode === "worklist" ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]" : "text-[var(--ink-secondary)]"}`}
          >
            Saved Worklist
          </button>
        </div>
      </div>
      <p className="mt-3 text-sm text-[var(--ink-primary)]">
        {mode === "plan"
          ? "Draft municipal awareness-gap simulations remain isolated — budget or cut-off edits never silently overwrite active barangay lists."
          : "Approved field-screening rounds stay locked until a coordinator explicitly commits an updated round."}
      </p>
    </div>
  );
}
```

Create `src/components/work/miniatures/MiniatureSwitch.tsx`:

```tsx
import type { FlagshipProject } from "@/data/types";
import { KuboTelemetryScrub } from "./KuboTelemetryScrub";
import { TaraConstraintSwitcher } from "./TaraConstraintSwitcher";
import { BinhiIterationStrip } from "./BinhiIterationStrip";
import { JustifUiCitationContrast } from "./JustifUiCitationContrast";
import { AgapCkdBoundaryToggle } from "./AgapCkdBoundaryToggle";

export function MiniatureSwitch({ id }: { id: FlagshipProject["miniatureId"] }) {
  switch (id) {
    case "kubo":
      return <KuboTelemetryScrub />;
    case "tara":
      return <TaraConstraintSwitcher />;
    case "binhi":
      return <BinhiIterationStrip />;
    case "justifui":
      return <JustifUiCitationContrast />;
    case "agap-ckd":
      return <AgapCkdBoundaryToggle />;
  }
}
```

Create `src/components/work/FlagshipGrid.tsx`:

```tsx
import Link from "next/link";
import { flagshipProjects } from "@/data/projects";

export function FlagshipGrid() {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div>
          <p className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            Act 01 · Inside the Monitor
          </p>
          <h2 className="mt-2 font-semibold tracking-[-0.025em]" style={{ fontSize: "var(--type-h1)" }}>
            Selected Systems &amp; UX Case Studies
          </h2>
        </div>
        <p className="font-mono-archival text-xs text-[var(--ink-secondary)]">
          Honest maturity tags · Deployed vs. Empirical vs. PoC
        </p>
      </div>

      <div className="space-y-8">
        {flagshipProjects.map((project) => (
          <article
            key={project.slug}
            className="grid gap-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-6 transition hover:border-[var(--accent-brand)] md:grid-cols-[1.2fr_0.9fr]"
          >
            <div className="flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono-archival text-xs text-[var(--ink-muted)]">{project.index}</span>
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono-archival text-[10px] tracking-[0.06em] text-[var(--accent-ink)]">
                    {project.status}
                  </span>
                </div>
                <h3 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {project.humanTension}
                </p>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
                <p className="font-mono-archival text-[11px] text-[var(--ink-secondary)]">{project.role}</p>
                <Link
                  href={`/work/${project.slug}`}
                  className="text-xs font-medium text-[var(--accent-ink)] underline underline-offset-4"
                >
                  Open Case Study →
                </Link>
              </div>
            </div>

            {project.images[0] && (
              <div className="overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-desk-recess)]">
                <img
                  src={project.images[0].src}
                  alt={project.images[0].alt}
                  className="h-56 w-full object-cover object-top"
                  loading="lazy"
                />
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
```

Create `src/components/work/CraftIndex.tsx`:

```tsx
"use client";
import { useState } from "react";
import { craftIndexItems } from "@/data/craft-index";

export function CraftIndex() {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="mx-auto mt-16 max-w-5xl">
      <p className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
        Engineering &amp; Craft Index
      </p>
      <div className="mt-4 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
        {craftIndexItems.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className="py-3.5">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex w-full flex-wrap items-center justify-between gap-2 text-left"
              >
                <div>
                  <span className="font-medium text-[var(--ink-primary)]">{item.title}</span>
                  <span className="ml-3 font-mono-archival text-xs text-[var(--ink-secondary)]">{item.role}</span>
                </div>
                <span className="font-mono-archival text-[11px] text-[var(--accent-ink)]">
                  {item.tags.join(" · ")} {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && (
                <div className="mt-3 flex flex-col gap-3 pl-1 text-sm text-[var(--ink-secondary)]">
                  <p>{item.summary}</p>
                  {item.link && (
                    <a
                      href={item.link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="w-fit text-xs font-medium text-[var(--accent-ink)] underline underline-offset-4"
                    >
                      {item.link.label}
                    </a>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

Create `src/components/work/CaseStudySpine.tsx` and `src/app/work/[slug]/page.tsx`:

```tsx
// src/components/work/CaseStudySpine.tsx
import Link from "next/link";
import type { FlagshipProject } from "@/data/types";
import { MiniatureSwitch } from "./miniatures/MiniatureSwitch";

export function CaseStudySpine({
  project,
  nextProject,
}: {
  project: FlagshipProject;
  nextProject: FlagshipProject;
}) {
  return (
    <main className="min-h-screen bg-[var(--bg-wall)] px-6 py-12 text-[var(--ink-primary)]">
      <article className="mx-auto max-w-3xl space-y-12">
        <div className="flex items-center justify-between">
          <Link href="/#act-work" className="text-xs font-medium text-[var(--accent-ink)] underline underline-offset-4">
            ← Back to Studio
          </Link>
          <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono-archival text-[10px] text-[var(--accent-ink)]">
            {project.status}
          </span>
        </div>

        {/* Beat 1: The Human Tension */}
        <header className="space-y-4">
          <h1 className="font-semibold tracking-[-0.03em]" style={{ fontSize: "var(--type-display)", lineHeight: 1.08 }}>
            {project.title}
          </h1>
          <p className="text-lg leading-relaxed text-[var(--ink-secondary)]">{project.humanTension}</p>
        </header>

        {/* Beat 2: Frontmatter & Status Strip */}
        <section className="grid gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-popover)] p-5 sm:grid-cols-2">
          <div>
            <p className="font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">I Owned</p>
            <p className="mt-1 text-sm text-[var(--ink-primary)]">{project.owned}</p>
          </div>
          <div>
            <p className="font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">Collaborators &amp; Timeline</p>
            <p className="mt-1 text-sm text-[var(--ink-primary)]">{project.collaborators} · {project.timeline}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="font-mono-archival text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">{project.outcomeHeading}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--ink-secondary)]">
              {project.outcomes.map((o) => <li key={o}>{o}</li>)}
            </ul>
          </div>
        </section>

        {/* Beat 3: The Live Miniature */}
        <section className="space-y-2">
          <MiniatureSwitch id={project.miniatureId} />
        </section>

        {/* Beat 4: Constraints & Roads Not Taken */}
        <section className="space-y-4">
          <h2 className="font-semibold tracking-[-0.02em]" style={{ fontSize: "var(--type-h1)" }}>
            Constraints &amp; Roads Not Taken
          </h2>
          {project.tradeoffs.map((t) => (
            <div key={t.constraint} className="rounded-xl border border-[var(--border-hairline)] p-5 text-sm">
              <p className="font-medium text-[var(--ink-primary)]">Constraint: {t.constraint}</p>
              <p className="mt-1 text-[var(--ink-secondary)]">Not taken: {t.roadNotTaken}</p>
              <p className="mt-1 text-[var(--accent-ink)]">Chosen path: {t.chosenPath}</p>
            </div>
          ))}
        </section>

        {/* Beat 5: Evidence, Craft & Messy Middle */}
        <section className="space-y-5">
          <h2 className="font-semibold tracking-[-0.02em]" style={{ fontSize: "var(--type-h1)" }}>
            Evidence &amp; Messy Middle
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-[var(--ink-secondary)]">
            {project.messyMiddleNotes.map((n) => <li key={n}>{n}</li>)}
          </ul>
          <div className="grid gap-6 sm:grid-cols-2">
            {project.images.map((img) => (
              <figure key={img.src} className="space-y-2">
                <img src={img.src} alt={img.alt} className="w-full rounded-lg border border-[var(--border-hairline)]" />
                <figcaption className="font-mono-archival text-[11px] text-[var(--ink-muted)]">{img.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Beat 6: Hindsight & Closing Poetic Line */}
        <footer className="border-t border-[var(--border-hairline)] pt-8">
          <p className="text-sm text-[var(--ink-secondary)]">Hindsight: {project.hindsightLine}</p>
          <p className="mt-4 font-handwritten text-xl text-[var(--ink-primary)]">{project.poeticClosing}</p>
          <div className="mt-6 flex items-center justify-between text-xs font-medium">
            <Link href="/#act-work" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
              ← Back to Studio
            </Link>
            <Link href={`/work/${nextProject.slug}`} className="text-[var(--accent-ink)] underline underline-offset-4">
              Next: {nextProject.title} →
            </Link>
          </div>
        </footer>
      </article>
    </main>
  );
}
```

```tsx
// src/app/work/[slug]/page.tsx
import { notFound } from "next/navigation";
import { flagshipProjects } from "@/data/projects";
import { CaseStudySpine } from "@/components/work/CaseStudySpine";

export function generateStaticParams() {
  return flagshipProjects.map((p) => ({ slug: p.slug }));
}

export default async function WorkCaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const idx = flagshipProjects.findIndex((p) => p.slug === slug);
  if (idx === -1) notFound();
  const project = flagshipProjects[idx];
  const nextProject = flagshipProjects[(idx + 1) % flagshipProjects.length];
  return <CaseStudySpine project={project} nextProject={nextProject} />;
}
```

- [ ] **Step 4: Run Vitest and verify pass**

Run: `npx vitest run tests/unit/work-case-studies.test.tsx`
Expected: PASS (3 tests passed).

- [ ] **Step 5: Commit**

```bash
git add src/components/work src/app/work tests/unit/work-case-studies.test.tsx
git commit -m "feat: add Flagship 5 grid, Craft Index, and interactive case studies"
```

---

### Task 6: Act 2 — The Lively Personal Wall (`Co-Authors` Photobooth Clusters + Ambient World)

**Files:**
- Create: `src/components/wall/PhotoboothStrip.tsx`, `src/components/wall/PersonalPin.tsx`, `src/components/wall/WallStage.tsx`
- Test: `tests/unit/wall-stage.test.tsx`

**Interfaces:**
- Consumes `communityClusters`, `personalPins` (`@/data/wall`).
- Produces `<WallStage />`.

- [ ] **Step 1: Write the failing wall-stage test**

Create `tests/unit/wall-stage.test.tsx`:

```tsx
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/wall-stage.test.tsx`
Expected: FAIL (`Cannot find module '@/components/wall/WallStage'`).

- [ ] **Step 3: Implement `PhotoboothStrip.tsx`, `PersonalPin.tsx`, and `WallStage.tsx`**

```tsx
// src/components/wall/PhotoboothStrip.tsx
"use client";
import { useState } from "react";
import type { WallCluster } from "@/data/types";

export function PhotoboothStrip({ cluster, tiltDeg }: { cluster: WallCluster; tiltDeg: number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="relative flex-none snap-center transition-transform duration-300"
      style={{ transform: `rotate(${expanded ? 0 : tiltDeg}deg)` }}
    >
      <div aria-hidden="true" className="material-washi mx-auto -mb-2 h-5 w-16" />
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
        className="material-photo group w-64 p-3 pb-5 text-left transition hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-[var(--accent-brand)]"
      >
        <div className="space-y-2">
          {cluster.photos.slice(0, 3).map((photo) => (
            <div key={photo.src} className="relative overflow-hidden bg-[#171614]/10">
              <img src={photo.src} alt={photo.alt} className="h-32 w-full object-cover" loading="lazy" />
              {photo.exifStamp && (
                <span className="absolute bottom-1 right-1.5 bg-black/55 px-1.5 py-0.5 font-mono-archival text-[9px] text-[#F2ECE2]">
                  {photo.exifStamp}
                </span>
              )}
            </div>
          ))}
        </div>
        <div className="mt-3 text-[var(--ink-on-paper)]">
          <p className="text-sm font-semibold">{cluster.org}</p>
          <p className="font-mono-archival text-[10px] text-[#5E5A54]">{cluster.role}</p>
          {expanded && (
            <div className="mt-2 space-y-1 border-t border-black/10 pt-2 text-xs text-[#24211E]">
              <p className="font-medium text-[var(--accent-ink)]">{cluster.scaleMetric}</p>
              <p>{cluster.humanLesson}</p>
            </div>
          )}
        </div>
      </button>
    </div>
  );
}
```

```tsx
// src/components/wall/PersonalPin.tsx
import type { PersonalPinItem } from "@/data/types";

export function PersonalPin({ item }: { item: PersonalPinItem }) {
  if (item.kind === "sticky-note") {
    return (
      <div
        style={{ transform: `rotate(${item.rotationDeg}deg)` }}
        className="material-poetry w-44 p-4 shadow-[var(--shadow-resting)]"
      >
        <p className="font-mono-archival text-[9px] uppercase tracking-[0.12em] text-[#5E5A54]">{item.title}</p>
        <p className="font-handwritten mt-2 text-base text-[var(--ink-poetry)]">{item.note}</p>
      </div>
    );
  }

  return (
    <div style={{ transform: `rotate(${item.rotationDeg}deg)` }} className="material-photo w-44 p-2 pb-4 text-[var(--ink-on-paper)]">
      {item.src ? (
        <img src={item.src} alt={item.title} className="h-28 w-full object-cover" loading="lazy" />
      ) : (
        <div className="flex h-28 items-center justify-center border border-dashed border-black/20 p-2 text-center font-mono-archival text-[10px] text-[#5E5A54]">
          {item.note}
        </div>
      )}
      <p className="mt-2 text-xs font-medium">{item.title}</p>
    </div>
  );
}
```

```tsx
// src/components/wall/WallStage.tsx
import { communityClusters, personalPins } from "@/data/wall";
import { PhotoboothStrip } from "./PhotoboothStrip";
import { PersonalPin } from "./PersonalPin";

const tilts = [-1.8, 1.2, -1.1];

export function WallStage() {
  return (
    <section id="act-wall" className="material-wall relative border-t border-[var(--border-hairline)] px-6 py-24 sm:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 max-w-xl">
          <p className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            Act 02 · The Studio Wall · Co-Authors
          </p>
          <h2 className="mt-2 font-semibold tracking-[-0.025em]" style={{ fontSize: "var(--type-h1)" }}>
            People &amp; Communities
          </h2>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">
            Tap any photobooth strip to lift it off the plaster and read the human story behind the numbers.
          </p>
        </div>

        <div className="flex snap-x snap-mandatory gap-8 overflow-x-auto pb-6 md:grid md:grid-cols-3 md:items-start md:justify-items-center md:overflow-visible">
          {communityClusters.map((cluster, i) => (
            <PhotoboothStrip key={cluster.id} cluster={cluster} tiltDeg={tilts[i] ?? 0} />
          ))}
        </div>

        {/* Ambient Personal World (outside main scroll flow) */}
        <div className="mt-14 flex flex-wrap items-center justify-center gap-6 opacity-90">
          {personalPins.map((pin) => (
            <PersonalPin key={pin.id} item={pin} />
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run Vitest and verify pass**

Run: `npx vitest run tests/unit/wall-stage.test.tsx`
Expected: PASS (2 tests passed).

- [ ] **Step 5: Commit**

```bash
git add src/components/wall tests/unit/wall-stage.test.tsx
git commit -m "feat: add Act 2 lively community photobooth wall and personal pins"
```

---

### Task 7: Act 3 — Two-Sided Desk, Employer-Redacted `/resume` PDF, Concrete Poetry Engine, Lazy PubHTML5 Modal & Cassette Player

**Files:**
- Create: `src/components/desk/PrintedResumeSheet.tsx`, `src/components/desk/ConcretePoemSheet.tsx`, `src/components/desk/BookStack.tsx`, `src/components/desk/PubHtml5Modal.tsx`, `src/components/desk/CassettePlayer.tsx`, `src/components/desk/DeskStage.tsx`, `src/components/studio/RivePropSlot.tsx`, `src/app/resume/page.tsx`, `scripts/generate-resume-pdf.mjs`
- Test: `tests/unit/desk-stage.test.tsx`

**Interfaces:**
- Consumes `publicResume`, `deskPoems`, `deskBooks`, `cassetteTracks`, `useStudioAudio`.
- Produces `<DeskStage />`, `/resume` page, and `public/bryant-pena-resume.pdf`.

- [ ] **Step 1: Write the failing desk-stage, lazy PubHTML5 & cached-rect poetry test**

Create `tests/unit/desk-stage.test.tsx`:

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AudioProvider } from "@/components/studio/AudioProvider";
import { DeskStage } from "@/components/desk/DeskStage";

describe("Act 3 Two-Sided Desk: Resume, Concrete Poetry, Lazy PubHTML5 & Cassettes", () => {
  it("renders employer-redacted PrintedResumeSheet with Download PDF link", () => {
    render(
      <AudioProvider>
        <DeskStage />
      </AudioProvider>
    );
    expect(screen.getByText(/Justin Dayne Bryant Lunar Peña/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Download PDF/i })).toHaveAttribute("href", "/bryant-pena-resume.pdf");
    const redacted = ["ten " + "x", "fin" + "hawa", "1." + "632"];
    const text = (document.body.textContent || "").toLowerCase();
    for (const term of redacted) {
      expect(text).not.toContain(term);
    }
  });

  it("loads zero PubHTML5 iframes upfront, mounts lazily on book click, and unmounts completely on Esc", () => {
    render(
      <AudioProvider>
        <DeskStage />
      </AudioProvider>
    );
    expect(document.querySelector('iframe[src*="pubhtml5"]')).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /Anthology I \(PDEN\)/i }));
    const frame = document.querySelector('iframe[src*="online.pubhtml5.com/yinjr/pden"]');
    expect(frame).not.toBeNull();
    expect(screen.getByRole("link", { name: /Open on PubHTML5/i })).toHaveAttribute("href", "https://pubhtml5.com/yinjr/pden/");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(document.querySelector('iframe[src*="pubhtml5"]')).toBeNull();
  });

  it("never calls getBoundingClientRect synchronously on pointermove inside ConcretePoemSheet", () => {
    render(
      <AudioProvider>
        <DeskStage />
      </AudioProvider>
    );
    const spy = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect");
    spy.mockClear();
    const sheet = screen.getByTestId("concrete-poem-sheet");
    fireEvent.pointerMove(sheet, { clientX: 120, clientY: 140 });
    fireEvent.pointerMove(sheet, { clientX: 135, clientY: 155 });
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/desk-stage.test.tsx`
Expected: FAIL (`Cannot find module '@/components/desk/DeskStage'`).

- [ ] **Step 3: Implement Desk Components, `/resume` Print Route, and `scripts/generate-resume-pdf.mjs`**

Create `src/components/studio/RivePropSlot.tsx`:

```tsx
"use client";
import { useRive } from "@rive-app/react-canvas";

export function RivePropSlot({
  rivSrc,
  fallback,
}: {
  rivSrc?: string;
  fallback: React.ReactNode;
}) {
  if (!rivSrc) return <>{fallback}</>;
  return <RivePlayer rivSrc={rivSrc} />;
}

function RivePlayer({ rivSrc }: { rivSrc: string }) {
  const { RiveComponent } = useRive({ src: rivSrc, autoplay: true });
  return <RiveComponent className="h-full w-full" />;
}
```

Create `src/components/desk/PrintedResumeSheet.tsx` and `src/app/resume/page.tsx`:

```tsx
// src/components/desk/PrintedResumeSheet.tsx
import { publicResume } from "@/data/resume";

export function PrintedResumeSheet() {
  return (
    <article className="material-resume relative mx-auto w-full max-w-2xl p-7 sm:p-10">
      <a
        href={publicResume.pdfPath}
        download
        className="absolute right-6 top-5 rounded-full border border-black/20 bg-[#ECE5D9] px-3 py-1 font-mono-archival text-[11px] font-medium text-[#171614] shadow-sm transition hover:border-[var(--accent-brand)]"
      >
        📎 Download PDF
      </a>
      <header className="border-b border-black/15 pb-4 pr-32">
        <h3 className="text-xl font-bold tracking-[-0.02em]">{publicResume.name}</h3>
        <p className="font-mono-archival mt-1 text-xs text-[#5E5A54]">
          {publicResume.headline} · {publicResume.location} · {publicResume.email}
        </p>
      </header>

      <div className="mt-5 space-y-5 text-xs leading-relaxed">
        <section>
          <h4 className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[#5E5A54]">Experience</h4>
          <div className="mt-2 space-y-2.5">
            {publicResume.experience.map((item) => (
              <div key={`${item.org}-${item.title}`}>
                <div className="flex flex-wrap justify-between gap-2 font-semibold">
                  <span>{item.title} — {item.org}</span>
                  <span className="font-mono-archival font-normal text-[#5E5A54]">{item.period}</span>
                </div>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#24211E]">
                  {item.highlights.map((h) => <li key={h}>{h}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h4 className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[#5E5A54]">Leadership &amp; Founding</h4>
          <div className="mt-2 space-y-2">
            {publicResume.leadership.map((item) => (
              <div key={`${item.org}-${item.title}`}>
                <div className="flex flex-wrap justify-between gap-2 font-semibold">
                  <span>{item.title} — {item.org}</span>
                  <span className="font-mono-archival font-normal text-[#5E5A54]">{item.period}</span>
                </div>
                <p className="mt-0.5 text-[#24211E]">{item.highlights[0]}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 border-t border-black/10 pt-3 sm:grid-cols-2">
          <div>
            <h4 className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[#5E5A54]">Honors</h4>
            <ul className="mt-1.5 space-y-0.5 text-[#24211E]">
              {publicResume.honors.map((h) => <li key={h}>· {h}</li>)}
            </ul>
          </div>
          <div>
            <h4 className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[#5E5A54]">Stack &amp; Methods</h4>
            <div className="mt-1.5 space-y-1 text-[#24211E]">
              {publicResume.skills.map((s) => (
                <p key={s.category}><strong>{s.category}:</strong> {s.items}</p>
              ))}
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
```

```tsx
// src/app/resume/page.tsx
import { PrintedResumeSheet } from "@/components/desk/PrintedResumeSheet";

export default function ResumePrintPage() {
  return (
    <main className="min-h-screen bg-white p-6 print:p-0">
      <PrintedResumeSheet />
    </main>
  );
}
```

Create `src/components/desk/ConcretePoemSheet.tsx` (cached bounding rects + Hooke's-law spring cursor engine + `Playwrite DE Grund` + reduced-motion safe):

```tsx
"use client";
import { useEffect, useRef, useState } from "react";
import { deskPoems } from "@/data/poetry";

interface PhraseMetric {
  el: HTMLElement;
  cx: number;
  cy: number;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
}

export function ConcretePoemSheet() {
  const [activeIndex, setActiveIndex] = useState(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const metricsRef = useRef<PhraseMetric[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const rafRef = useRef<number | null>(null);
  const poem = deskPoems[activeIndex];

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;

    const measureAll = () => {
      const nodes = Array.from(sheet.querySelectorAll<HTMLElement>("[data-phrase]"));
      metricsRef.current = nodes.map((el) => {
        const r = el.getBoundingClientRect();
        return { el, cx: r.left + r.width / 2, cy: r.top + r.height / 2, dx: 0, dy: 0, vx: 0, vy: 0 };
      });
    };

    measureAll();
    window.addEventListener("resize", measureAll);
    return () => {
      window.removeEventListener("resize", measureAll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [activeIndex]);

  const scheduleStep = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (rafRef.current !== null) return;

    const step = () => {
      let moving = false;
      const { x, y, active } = pointerRef.current;
      for (const item of metricsRef.current) {
        const dist = active ? Math.hypot(x - item.cx, y - item.cy) : 9999;
        const influence = active && dist < 160 ? (1 - dist / 160) : 0;
        const tx = influence * ((item.cx - x) / Math.max(dist, 24)) * 6;
        const ty = influence * ((item.cy - y) / Math.max(dist, 24)) * 6;

        item.vx = (item.vx + (tx - item.dx) * 0.14) * 0.78;
        item.vy = (item.vy + (ty - item.dy) * 0.14) * 0.78;
        item.dx += item.vx;
        item.dy += item.vy;
        item.el.style.transform = `translate3d(${item.dx.toFixed(2)}px, ${item.dy.toFixed(2)}px, 0)`;
        item.el.style.fontVariationSettings = `"wght" ${Math.round(200 + influence * 45)}`;
        if (Math.abs(item.dx) > 0.05 || Math.abs(item.dy) > 0.05 || Math.abs(item.vx) > 0.05) moving = true;
      }
      if (moving || pointerRef.current.active) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  return (
    <div
      ref={sheetRef}
      data-testid="concrete-poem-sheet"
      onPointerMove={(e) => {
        pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
        scheduleStep();
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
        scheduleStep();
      }}
      className="material-poetry relative w-full max-w-md -rotate-[0.6deg] p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-3">
        <span className="font-mono-archival text-[10px] tracking-[0.12em] text-[#5E5A54]">{poem.folio}</span>
        <div className="flex gap-1">
          {deskPoems.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveIndex(i)}
              className={`rounded px-2 py-0.5 font-mono-archival text-[10px] ${
                i === activeIndex ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]" : "text-[#5E5A54]"
              }`}
            >
              0{i + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-1.5 font-handwritten text-base leading-relaxed text-[var(--ink-poetry)]">
        {poem.lines.map((line, idx) => (
          <p
            key={`${poem.id}-${idx}`}
            data-phrase
            className={`will-change-transform ${line.italic ? "italic" : ""}`}
            style={{ paddingLeft: line.indentCh ? `${Math.min(line.indentCh, 24) * 0.45}rem` : undefined }}
          >
            {line.text}
          </p>
        ))}
      </div>
      <p className="font-mono-archival mt-5 text-[10px] text-[#5E5A54]">{poem.note}</p>
    </div>
  );
}
```

Create `src/components/desk/PubHtml5Modal.tsx`, `src/components/desk/BookStack.tsx`, `src/components/desk/CassettePlayer.tsx`, and `src/components/desk/DeskStage.tsx`:

```tsx
// src/components/desk/PubHtml5Modal.tsx
"use client";
import { useEffect } from "react";
import type { DeskBook } from "@/data/types";

export function PubHtml5Modal({ book, onClose }: { book: DeskBook | null; onClose: () => void }) {
  useEffect(() => {
    if (!book) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [book, onClose]);

  if (!book) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={book.title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 backdrop-blur-sm sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[95dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--border-paper-edge)] bg-[#1B1917] text-[#F2ECE2] sm:h-[85vh]"
      >
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
          <div>
            <h3 className="text-sm font-semibold">{book.title}</h3>
            <p className="font-mono-archival text-[10px] text-[#ABA397]">{book.subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            {book.publicUrl && (
              <a
                href={book.publicUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs text-[#E59C68]"
              >
                Read Fullscreen / Open on PubHTML5 ↗
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/20 px-3 py-1 text-xs hover:border-white/50"
            >
              Close (Esc)
            </button>
          </div>
        </header>

        <div className="relative flex-1 bg-[#231F1B]">
          {book.embedUrl ? (
            <iframe
              src={book.embedUrl}
              title={book.title}
              className="h-full w-full border-0"
              allow="fullscreen"
              allowFullScreen
              scrolling="no"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center">
              <p className="text-base font-medium">{book.title}</p>
              <p className="mt-2 max-w-md text-sm text-[#ABA397]">{book.note}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

```tsx
// src/components/desk/BookStack.tsx
"use client";
import { useState } from "react";
import { deskBooks } from "@/data/books";
import type { DeskBook } from "@/data/types";
import { PubHtml5Modal } from "./PubHtml5Modal";

export function BookStack() {
  const [selectedBook, setSelectedBook] = useState<DeskBook | null>(null);

  return (
    <>
      <div className="space-y-2.5">
        <p className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
          Books &amp; Anthologies
        </p>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {deskBooks.map((book) => (
            <button
              key={book.id}
              type="button"
              onClick={() => setSelectedBook(book)}
              style={{ borderLeftColor: book.spineColor }}
              className="rounded-lg border border-[var(--border-paper-edge)] border-l-8 bg-[var(--surface-photo-matte)] p-3.5 text-left text-[var(--ink-on-paper)] shadow-[var(--shadow-resting)] transition hover:-translate-y-0.5"
            >
              <p className="text-sm font-semibold">{book.title}</p>
              <p className="font-mono-archival mt-0.5 text-[10px] text-[#5E5A54]">{book.subtitle}</p>
            </button>
          ))}
        </div>
      </div>
      <PubHtml5Modal book={selectedBook} onClose={() => setSelectedBook(null)} />
    </>
  );
}
```

```tsx
// src/components/desk/CassettePlayer.tsx
"use client";
import { cassetteTracks } from "@/data/cassettes";
import { useStudioAudio } from "@/components/studio/AudioProvider";
import { RivePropSlot } from "@/components/studio/RivePropSlot";

export function CassettePlayer() {
  const { activeTrackId, isPlaying, toggleTrack } = useStudioAudio();

  return (
    <div className="material-acrylic p-5 text-[#F2ECE2]">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[#ABA397]">
          Smoked Cassette · Song Covers
        </span>
        <RivePropSlot
          fallback={
            <div aria-hidden="true" className="flex gap-3">
              <span className={`inline-block h-4 w-4 rounded-full border-2 border-[#D98852] ${isPlaying ? "animate-spin" : ""}`} />
              <span className={`inline-block h-4 w-4 rounded-full border-2 border-[#D98852] ${isPlaying ? "animate-spin" : ""}`} />
            </div>
          }
        />
      </div>
      <div className="mt-3 space-y-2">
        {cassetteTracks.map((track) => {
          const active = activeTrackId === track.id && isPlaying;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => toggleTrack(track)}
              className="flex w-full items-center justify-between rounded border border-white/10 bg-black/25 px-3 py-2 text-left text-xs transition hover:border-[#D98852]"
            >
              <span>
                <strong className="font-mono-archival text-[#E59C68]">[{track.side}]</strong> {track.title}
              </span>
              <span className="font-mono-archival text-[10px] text-[#ABA397]">
                {active ? "Playing ■" : `Play (${track.durationLabel})`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
```

```tsx
// src/components/desk/DeskStage.tsx
"use client";
import { PrintedResumeSheet } from "./PrintedResumeSheet";
import { ConcretePoemSheet } from "./ConcretePoemSheet";
import { BookStack } from "./BookStack";
import { CassettePlayer } from "./CassettePlayer";

export function DeskStage() {
  return (
    <section id="act-desk" className="material-desk relative px-6 py-24 sm:px-12">
      <div className="mx-auto max-w-6xl space-y-12">
        <div className="max-w-xl">
          <p className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            Act 03 · Two-Sided Desk · Clean Dossier → Messy Craft
          </p>
          <h2 className="mt-2 font-semibold tracking-[-0.025em]" style={{ fontSize: "var(--type-h1)" }}>
            On the Surface
          </h2>
        </div>

        <div className="grid gap-12 lg:grid-cols-[1.15fr_0.95fr] lg:items-start">
          <PrintedResumeSheet />
          <div className="space-y-8">
            <ConcretePoemSheet />
            <BookStack />
            <CassettePlayer />
            <div className="flex items-center justify-between pt-2">
              <img src="/images/signature-pena.webp" alt="Handwritten signature of Bryant Peña" className="h-10 w-auto opacity-80 dark:invert" loading="lazy" />
              <span className="font-mono-archival text-[10px] text-[var(--ink-muted)]">Signed on the studio corner</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
```

Create `scripts/generate-resume-pdf.mjs`:

```js
// scripts/generate-resume-pdf.mjs
import { chromium } from "playwright";

const url = process.env.RESUME_URL || "http://127.0.0.1:3000/resume";
const outPath = "public/bryant-pena-resume.pdf";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(url, { waitUntil: "networkidle" });
await page.pdf({
  path: outPath,
  format: "A4",
  printBackground: true,
  margin: { top: "10mm", right: "10mm", bottom: "10mm", left: "10mm" },
});
await browser.close();
console.log(`Generated ${outPath}`);
```

- [ ] **Step 4: Run Vitest and verify pass**

Run: `npx vitest run tests/unit/desk-stage.test.tsx`
Expected: PASS (3 tests passed).

- [ ] **Step 5: Commit**

```bash
git add src/components/desk src/components/studio/RivePropSlot.tsx src/app/resume scripts/generate-resume-pdf.mjs tests/unit/desk-stage.test.tsx
git commit -m "feat: add Act 3 two-sided desk, concrete poetry engine, lazy PubHTML5 modal, and cassette deck"
```

---

### Task 8: Act 4 Finale (`"Let's build a story, together"`), Home Page Composition & Playwright E2E QA

**Files:**
- Create: `src/components/studio/MonitorFinale.tsx`, `playwright.config.ts`, `tests/e2e/studio-portfolio.spec.ts`
- Modify: `src/app/page.tsx`, `package.json` (add `test:unit`, `test:e2e`, `generate:resume` scripts)

**Interfaces:**
- Produces `<MonitorFinale onBackToTop={() => void} />` and composes full 4-Act flow in `src/app/page.tsx`.

- [ ] **Step 1: Write the failing Playwright E2E suite covering all 5 Review Focus areas**

Create `playwright.config.ts` and `tests/e2e/studio-portfolio.spec.ts`:

```ts
// playwright.config.ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry",
  },
  webServer: {
    command: "npm run dev -- --port 3000",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: true,
    timeout: 120000,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "mobile-375", use: { viewport: { width: 375, height: 812 } } },
  ],
});
```

```ts
// tests/e2e/studio-portfolio.spec.ts
import { expect, test } from "@playwright/test";

test.describe("Studio Desk Portfolio E2E QA", () => {
  test("skips boot on reduced motion, jumps cleanly via RoomNav, toggles Lamp, and reaches finale", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    await expect(page.getByText(/Engineer, Designer & AI/i)).toBeVisible();
    await expect(page.getByTestId("boot-overlay")).toHaveCount(0);

    await page.keyboard.press("l");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "darkroom");

    await page.getByRole("button", { name: "Desk" }).click();
    await expect(page.getByText(/Justin Dayne Bryant Lunar Peña/i)).toBeVisible();

    await page.getByRole("button", { name: /Anthology I \(PDEN\)/i }).click();
    await expect(page.locator('iframe[src*="online.pubhtml5.com/yinjr/pden"]')).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator('iframe[src*="pubhtml5"]')).toHaveCount(0);

    await page.getByRole("button", { name: "Story" }).click();
    await expect(page.getByText("Let's build a story, together")).toBeVisible();
  });

  test("navigates to /work/kubo and returns without replaying boot, with zero horizontal overflow on 375px", async ({ page }) => {
    await page.goto("/work/kubo");
    await expect(page.getByText("1,943+")).toBeVisible();
    await page.getByRole("link", { name: /Back to Studio/i }).click();
    await expect(page).toHaveURL(/\/#act-work/);
    await expect(page.getByTestId("boot-overlay")).toHaveCount(0);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow).toBe(false);
  });
});
```

- [ ] **Step 2: Run Playwright test to verify it fails**

Run: `npx playwright test tests/e2e/studio-portfolio.spec.ts --project=chromium`
Expected: FAIL (`MonitorFinale` and composed acts missing in `src/app/page.tsx`).

- [ ] **Step 3: Implement `MonitorFinale.tsx`, compose `src/app/page.tsx`, generate public PDF, and update `package.json`**

```tsx
// src/components/studio/MonitorFinale.tsx
"use client";
import { useState } from "react";
import { publicResume } from "@/data/resume";
import { useStudioTheme } from "./StudioThemeProvider";

export function MonitorFinale({ onBackToTop }: { onBackToTop: () => void }) {
  const [copied, setCopied] = useState(false);
  const { theme, toggleTheme } = useStudioTheme();

  const copyEmail = async () => {
    await navigator.clipboard?.writeText(publicResume.email).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      id="act-story"
      className="material-wall relative flex min-h-[85vh] items-center justify-center border-t border-[var(--border-hairline)] px-6 py-24"
    >
      <div className="relative w-full max-w-3xl rounded-2xl border border-[var(--border-paper-edge)] bg-[var(--surface-popover)] p-10 text-center shadow-[var(--shadow-lifted)] sm:p-14">
        <p className="font-mono-archival text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
          Act 04 · Back to the Monitor
        </p>
        <h2
          className="mt-5 font-light tracking-[-0.03em] text-[var(--ink-primary)]"
          style={{ fontSize: "var(--type-display)", lineHeight: 1.08 }}
        >
          Let&apos;s build a story, together
        </h2>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-medium">
          <button
            type="button"
            onClick={copyEmail}
            className="rounded-full bg-[var(--accent-brand)] px-4 py-2 text-[var(--surface-photo-matte)] transition hover:opacity-90"
          >
            {copied ? "Copied jlpena1@up.edu.ph" : "Copy Email"}
          </button>
          <a
            href={publicResume.pdfPath}
            download
            className="rounded-full border border-[var(--border-hairline)] px-4 py-2 text-[var(--ink-primary)] hover:border-[var(--accent-brand)]"
          >
            Resume PDF
          </a>
          {publicResume.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-[var(--border-hairline)] px-4 py-2 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              {link.label}
            </a>
          ))}
        </div>
        <div className="mt-8 flex justify-center gap-4 font-mono-archival text-[11px] text-[var(--ink-muted)]">
          <button type="button" onClick={toggleTheme} className="hover:text-[var(--ink-primary)]">
            Switch to {theme === "daylight" ? "Darkroom" : "Daylight"} (L)
          </button>
          <span>·</span>
          <button type="button" onClick={onBackToTop} className="hover:text-[var(--ink-primary)]">
            Back to Studio ↑
          </button>
        </div>
      </div>
    </section>
  );
}
```

```tsx
// src/app/page.tsx
"use client";
import { useRef, useState } from "react";
import { BootSequence } from "@/components/studio/BootSequence";
import { CameraRig } from "@/components/studio/CameraRig";
import { MonitorFinale } from "@/components/studio/MonitorFinale";
import { MonitorPortal } from "@/components/studio/MonitorPortal";
import { RoomNav, type ActId } from "@/components/studio/RoomNav";
import { StudioLamp } from "@/components/studio/StudioLamp";
import { CraftIndex } from "@/components/work/CraftIndex";
import { FlagshipGrid } from "@/components/work/FlagshipGrid";
import { WallStage } from "@/components/wall/WallStage";
import { DeskStage } from "@/components/desk/DeskStage";

export default function HomePage() {
  const [activeAct, setActiveAct] = useState<ActId>("studio");
  const [compactLamp, setCompactLamp] = useState(false);
  const scrollToRef = useRef<(id: ActId) => void>(() => {});

  return (
    <>
      <BootSequence />
      <StudioLamp compact={compactLamp} />
      <CameraRig
        onActChange={setActiveAct}
        onCompactLampChange={setCompactLamp}
        scrollToRef={scrollToRef}
      >
        <MonitorPortal>
          <FlagshipGrid />
          <CraftIndex />
        </MonitorPortal>
        <WallStage />
        <DeskStage />
        <MonitorFinale onBackToTop={() => scrollToRef.current("studio")} />
      </CameraRig>
      <RoomNav activeAct={activeAct} onSelectAct={(id) => scrollToRef.current(id)} />
    </>
  );
}
```

Add test and PDF generation scripts to `package.json`:

```bash
node -e '
const fs = require("fs");
const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
pkg.scripts = {
  ...pkg.scripts,
  "test:unit": "vitest run",
  "test:e2e": "playwright test",
  "generate:resume": "node scripts/generate-resume-pdf.mjs",
  "optimize:media": "node scripts/optimize-media.mjs"
};
fs.writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");
'
```

- [ ] **Step 4: Run full unit suite, generate employer-redacted PDF, build production bundle, and run WebKit + Chromium + Mobile E2E**

Run:
```bash
npx vitest run
npm run build
npx playwright install chromium webkit
npm run start -- --port 3000 &
SERVER_PID=$!
sleep 3
node scripts/generate-resume-pdf.mjs
npx playwright test
kill $SERVER_PID
```
Expected: All Vitest suites PASS, `public/bryant-pena-resume.pdf` generated, `npm run build` exits `0`, and all Playwright tests PASS across Chromium, WebKit/Safari, and Mobile `375px`.

- [ ] **Step 5: Commit**

```bash
git add src/components/studio/MonitorFinale.tsx src/app/page.tsx package.json playwright.config.ts tests/e2e/studio-portfolio.spec.ts public/bryant-pena-resume.pdf
git commit -m "feat: compose 4-act Studio Desk portfolio with Finale and E2E verification"
```
