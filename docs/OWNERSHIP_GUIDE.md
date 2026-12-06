# Codebase Reverse-Engineering & Ownership Guide

> **Owner:** Bryant Peña (`brypena.com`) · **Branch audited:** `main` (`73b632f` + local DevOps polish)  
> Use this handbook whenever you want to rewrite storytelling prose, update projects/poems/notes, tweak 3D studio props, understand any React/Three.js concept, or scale the site long-term.

---

## 1. Master "Where Do I Edit X?" Control Map

Everything user-facing falls into one of two buckets: **structured content (`src/data/`)** and **scene/overlay copy (`src/components/`)**.

### Storytelling Prose & Writing

| What you see on screen | Exact file & symbol | Notes |
| --- | --- | --- |
| **Corkboard tour intro** (*"Off the clock, most of my life lives right here on this board."*) | [ScrollStoryOverlay.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/components/studio3d/ScrollStoryOverlay.tsx#L9) (`INTRO_COPY`) | Appears as word-by-word animated prose right before the first photocard lifts. |
| **Poetry stack intro** (*"Whenever the noise in my head gets too loud..."*) | [ScrollStoryOverlay.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/components/studio3d/ScrollStoryOverlay.tsx#L10-L11) (`POETRY_COPY`) | Typed out character-by-character before the poem stack rises. |
| **Photobooth card side prose** (UXLB, YSES, Los Baños Outreach) & corkboard photos | [wall.ts](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/data/wall.ts) (`communityClusters[].storyLine`, `.photos`, `.role`, `.scaleMetric`) | `storyLine` drives the side prose in 3D scroll mode; `org`/`role`/`humanLesson` also feed the mobile fallback view. |
| **3D Corkboard sticky notes** (*"and if your dream scares you..."*, checklist, *"hire me now pls"*) | [corkboard.ts](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/data/corkboard.ts) (`corkboardStickyNotes`) | Edit text, checklist items, colors, rotation, and 3D coordinates directly as data. |
| **5 Poems on the desk** (stillness of the shore, *love.*, etc.) | [poetry.ts](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/data/poetry.ts) (`deskPoems`) | Supports regular stanzas (`layout: "stanza"`) or spatial concrete indentation (`layout: "concrete-drift"` + `indentCh`). Auto-fits font size inside `PoemTypewriterStage.tsx`. |

### Portfolio Work, Bio, Resume & Desk Media

| What you see on screen | Exact file & symbol | Notes |
| --- | --- | --- |
| **5 Flagship Case Studies** (`kubo`, `tara`, `binhi`, `justifui`, `agap-ckd`) | [projects.ts](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/data/projects.ts) (`flagshipProjects`) | Drives BOTH the 3D orbital showcase and `/work/[slug]` / Reader overlay pages. |
| **More Builds archive table** (`Tuklas`, `Anico`, etc.) | [craft-index.ts](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/data/craft-index.ts) (`craftIndexItems`) | Expandable rows below the orbital showcase. |
| **About Me postcard & 4 pop-out paper slips** | [AboutStage.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/components/studio/AboutStage.tsx) (`ABOUT_PAPER_SLIPS`, `renderPaperSlipContent`) | Holds *"Software, interfaces, and human-centered AI — built with a heart."* plus the UPLB, DOST, Ten X Dev, QE 360, YSES, and UXLB sticker slips. |
| **Resume data, links & PDF** | [resume.ts](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/data/resume.ts) (`publicResume`), [bryant-pena-resume.pdf](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/public/bryant-pena-resume.pdf) | Email (`hello@brypena.com`), GitHub/LinkedIn URLs, education, experience, and `/resume` route. |
| **4 Stacked Books & PDFs on right desk** | [books.ts](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/data/books.ts) (`deskBooks`), `public/pdfs/*.pdf` | `embedUrl` opens PubHTML5 flipbooks; `pdfPath` opens local PDFs directly. |
| **Cassette mixtape tracks** | [cassettes.ts](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/data/cassettes.ts) (`cassetteTracks`) | Optional `audioSrc` plays `.mp3`/`.wav` from `public/`. |
| **Hero CRT quote** (*"GOOD DESIGN SOLVES PROBLEMS..."*) | Keep all 3 synced: [PixelToAboutReveal.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/components/studio/PixelToAboutReveal.tsx#L261-L270), [page.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/app/page.tsx#L775-L784), [StudioMonitor3D.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/components/studio3d/StudioMonitor3D.tsx#L93-L99) | Shown at opening load, inside the 2D retro bridge, and painted onto the 3D monitor texture. |
| **Contact footer** (*"Let's build a story, together"*) | [page.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/app/page.tsx#L872-L950) (`#contact-stage`) & [MonitorFinale.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/components/studio/MonitorFinale.tsx) | `page.tsx` powers the main flow footer; `MonitorFinale.tsx` powers the mobile/no-WebGL fallback. |
| **Seasonal "Anik-Anik"** (`christmas`, `summer`, `rainy`, `default`) | [studio-season.ts](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/lib/studio-season.ts) (`SEASON_OVERRIDE`, `getActiveStudioSeason`) | Currently auto-switches by month (`Sept–Dec` = `"christmas"` parol & fairy lights). |
| **SEO, domain, OpenGraph & browser tab title** | [layout.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/app/layout.tsx#L27-L47) (`metadata`) | Controls title, description, canonical URL (`https://brypena.com`), and LinkedIn/FB preview metadata. |

### Automated Confidentiality Guardrail (`tests/unit/data-guardrails.test.ts`)

[data-guardrails.test.ts](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/tests/unit/data-guardrails.test.ts) serializes all files in `src/data/` on every test run and **intentionally fails the build** if:
- NDA-protected project names, confidential employer strings, or raw GWA numbers (`1.632`, `1.53`) slip into `src/data/*`,
- Project lifecycle badges on `justifui` / `agap-ckd` are altered,
- Private poem `hope` is re-added, or PubHTML5 embed URLs break.

> [!NOTE]
> Because `tests/unit/data-guardrails.test.ts` checks `src/data/*`, your approved external sticker links in `AboutStage.tsx` (`txd.dev`, `qe360`, `yses.org`, `uxelbi`) stay safely separate from the public portfolio data modules.

---

## 2. Repository Filesystem Map

```text
bry-design/
├── .github/workflows/
│   └── deploy-cloudflare-workers.yml  # CI/CD: unit tests -> lint -> build -> wrangler deploy
├── .nvmrc                             # Pins Node 22 for local & GitHub Actions parity
├── wrangler.jsonc                     # Cloudflare Workers Static Assets config (serves ./out on brypena.com)
├── next.config.ts                     # `output: "export"` static Next.js build + unoptimized images
├── package.json                       # Scripts: dev, build, start, lint, test:unit, test:e2e
├── playwright.config.ts               # E2E browser test runner (serves `npm start` on static `out/`)
├── vitest.config.ts                   # Fast unit test runner (jsdom + Testing Library)
│
├── public/                            # Copied verbatim to root URL `/` inside `out/`
│   ├── _headers                       # Cloudflare edge HTTP headers (CSP, Referrer-Policy, X-Content-Type-Options)
│   ├── bryant-pena-resume.pdf         # Live downloadable CV
│   ├── brand/                         # 4 SVG pixel wordmarks (bryant-pena-*.svg)
│   ├── images/                        # Case study mockups, UXLB photos, sticker logos, UP seal
│   ├── models/hirono/                 # Tripo 3D FBX model + Color/Normal/roughness/metallic JPGs
│   └── pdfs/                          # Local poetry/book anthologies
│
├── scripts/
│   ├── serve-static.mjs               # Zero-dependency static HTTP server for `./out`
│   ├── generate-resume-pdf.mjs        # Resume PDF generator utility
│   ├── optimize-media.mjs             # Image optimization utility
│   └── brand/                         # Pixel SVG generator scripts (`make-wordmark.mjs`, `pixel.mjs`)
│
├── src/
│   ├── app/                           # Next.js App Router pages & global styling
│   │   ├── layout.tsx                 # Root HTML, fonts (Jakarta, IBM Plex Mono, Playwrite), global Providers, SEO metadata
│   │   ├── page.tsx                   # Master orchestrator: scroll runways, Lenis, 3D vs fallback, sections
│   │   ├── globals.css                # Daylight/Darkroom CSS variables, paper grains, keyframes, die-cut stickers
│   │   ├── resume/page.tsx            # Dedicated printable /resume page
│   │   └── work/[slug]/page.tsx       # Statically pre-rendered /work/kubo, /work/tara, etc.
│   │
│   ├── data/                          # Typed plain-TS portfolio content (`types.ts` defines every schema)
│   ├── lib/                           # Pure utilities (camera timelines, seasonal logic, Three.js procedural PBR textures, GSAP plugin setup)
│   └── components/
│       ├── studio/                    # Inside-screen UI shell (Navbar, Cmd+K, About postcard, Audio, Theme, Cursor, Pixel Dissolve)
│       ├── studio3d/                  # Live Three.js / React Three Fiber 3D desk, room, window, bouquet, Hirono, lighting, story overlay
│       ├── work/                      # Orbital 3D project carousel, case-study reader, Craft Index, interactive miniatures
│       ├── wall/                      # Mobile / non-WebGL Wall fallback components
│       └── desk/                      # Reusable Desk UI components (BookStack, CassettePlayer, ConcretePoemSheet, PubHtml5Modal)
│
└── tests/
    ├── unit/                          # 11 fast Vitest suites (design tokens, confidentiality, bouquet geometry, story timeline, components)
    └── e2e/studio-portfolio.spec.ts   # End-to-end Playwright smoke suite
```

### Legacy / Unused Components (Safe Cleanup Candidates Later)
These 6 components exist from earlier design iterations and currently have `0` imports across `src/` (only `OrbitalStage3D.tsx` uses itself; verify before deleting):
`BootSequence.tsx`, `CameraRig.tsx`, `MonitorPortal.tsx`, `PixelHeroReveal.tsx`, `StudioLamp.tsx`, `FlagshipGrid.tsx`.

---

## 3. Tech Stack & Frontend Concepts (Reverse-Engineered)

### A. Next.js 16 Static Export (`output: "export"`)
Normally Next.js runs a Node.js server to render pages on request. Setting `output: "export"` in [next.config.ts](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/next.config.ts) compiles the **entire site ahead of time** into flat HTML/JS/CSS/asset files inside `out/`:
- **`generateStaticParams()`** inside `src/app/work/[slug]/page.tsx` loops over `flagshipProjects` at build time and emits 5 static HTML pages (`/work/kubo.html`, etc.).
- **Why this matters for hosting:** Flat files in `out/` cost nearly zero to serve from Cloudflare's edge (`brypena.com`) with instant cold-start times.
- **`"use client"` vs Server Components:** Any file touching `window`, React state/effects, WebGL (`<Canvas>`), or browser audio needs `"use client"` at line 1 so Next.js knows it hydrates interactively in the browser. Pure pages like `layout.tsx` stay Server Components.

### B. React 19 Hooks — Which One Does What in This App?
Think of React hooks as deciding **when React should re-render the DOM vs mutate at 60fps quietly**:

| Hook | Mental model | Real example in this repo |
| --- | --- | --- |
| **`useState`** | *"When this changes, re-render the UI."* | `mode` (`"flow"` \| `"beyond"`), `paletteOpen`, `inspectTarget` in [page.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/app/page.tsx). |
| **`useRef`** | *"Hold a mutable box across renders WITHOUT triggering a re-render."* (Critical for 60fps scroll & Three.js!) | `zoomProgressRef`, `exitProgressRef`, `lenisRef` in [page.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/app/page.tsx) — updating `exitProgressRef.current` 60 times a second never stalls React! |
| **`useEffect`** | *"Sync with the outside world after paint (events, timers, WebGL texture cleanup)."* | Global `Cmd+K` / `Escape` key listeners; disposing procedural textures (`tex.dispose()`) on unmount so GPU memory never leaks. |
| **`useLayoutEffect`** | *"Run synchronously BEFORE the browser paints the frame."* | Locking `history.scrollRestoration = "manual"` and jumping initial landing scroll right onto the CRT screen (`y = zoomRunway.offsetHeight`) on reload so the user never sees a 1-frame flash of the top studio. |
| **`useMemo`** | *"Compute an expensive object once per dependency change."* | `createWoodPBR(theme)` and `createCorkPBR()` in [studio-textures.ts](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/lib/studio-textures.ts) — generating noise canvases on CPU once per theme instead of 60 times/sec. |
| **`useCallback`** | *"Freeze a function's identity across renders so child `useEffect`s don't re-subscribe."* | `playFoley`, `handleToggleLamp`, `enterBeyond`, `scrollToY`. |
| **`useSyncExternalStore`** | *"Subscribe to a browser-only value safely during SSR hydration."* | Used in `AudioProvider.tsx` (`localStorage` mute state), `DeviceNav.tsx` (macOS `⌘K` vs `Ctrl+K` vs phone `null`), `AboutStage.tsx` (live `Asia/Manila` clock), and `page.tsx` (`use3D` desktop check). Prevents hydration mismatch errors between server HTML and client browser! |
| **`useContext` (Providers)** | *"Broadcast shared global state down the whole tree without prop-drilling."* | `layout.tsx` wraps everything in `StudioThemeProvider` (daylight/darkroom), `AudioProvider` (SFX + tape deck), and `CursorProvider` (custom cursor label). |

### C. Three.js & React Three Fiber (R3F) Explained
- **Declarative 3D Scene Graph:** `@react-three/fiber` lets you write Three.js scenes as JSX components inside `<Canvas>` ([StudioCanvas.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/components/studio3d/StudioCanvas.tsx)). Every `<mesh>` needs two children: a **Geometry** (shape: `<boxGeometry>`, `<sphereGeometry>`, `THREE.LatheGeometry`, etc.) and a **Material** (surface response to light: `<meshStandardMaterial roughness={} metalness={} />`).
- **Metric Coordinate System ([studio-camera.ts](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/lib/studio-camera.ts)):**
  - `1 unit = 1 meter`
  - `Y = 0` is the flat wooden tabletop (`+Y` goes up)
  - `X = 0` is center (`-X` left toward window/vase, `+X` right toward corkboard/books)
  - `Z = -0.46` is the rear plaster wall (`+Z` comes toward the viewer)
- **Procedural PBR & `CanvasTexture`s:** Instead of downloading 40 MB of textures, [studio-textures.ts](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/lib/studio-textures.ts) paints 2D `<canvas>` bitmaps in memory for wood grain, plaster, cork, bump maps (`bumpMap` fakes depth), roughness maps, and etched wall lettering (`BRYANT PEÑA`). `StudioMonitor3D`, `StudioWindow3D`, sticky notes, photobooth strips, and the UP ID use the exact same `THREE.CanvasTexture` pattern.
- **External 3D Models (`HironoFigurine3D.tsx`):**
  1. Loads `public/models/hirono/hirono.fbx` via Three's `FBXLoader`.
  2. Intercepts Tripo's internal relative `.fbm` paths with `THREE.LoadingManager.setURLModifier(...)` so every texture resolves to `/models/hirono/{Color,Normal,roughness,metallic}.jpg` with zero 404s.
  3. Measures the bounding box with `THREE.Box3().setFromObject(fbx)`, scales height uniformly to `0.118m` (11.8cm), centers X/Z, and sets `min.y` to `0` so it stands flush on the desk.
- **Frame-Rate-Independent Animation (`useFrame`):** R3F runs `useFrame((state, delta) => ...)` on every monitor refresh (60Hz/120Hz). Using `1 - Math.exp(-lambda * delta)` with `THREE.MathUtils.lerp` makes camera motion, lamp pulls, card lifts, and bokeh feel equally smooth on both 60Hz and 120Hz displays.
- **Frameloop Optimization:** Notice `frameloop={paused ? "demand" : "always"}` in [StudioCanvas.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/components/studio3d/StudioCanvas.tsx#L97). Whenever you scroll deep inside the 2D portfolio (work/craft/contact), Three.js pauses rendering completely so your laptop fans stay silent and orbital scroll stays silky smooth.

### D. Scroll Choreography & Animations
[page.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/app/page.tsx) stacks 4 scroll phases driven by **Lenis** smooth scrolling (`lenisRef`):
1. **Top Runway (`145vh`, `zoomRunwayRef`):** Reload always lands at the bottom (`y = 145vh`, inside the monitor). Scrolling **up** drives `zoomProgressRef` from `1 → 0`, smoothly pulling the 3D camera back from the screen out to the wide studio desk.
2. **Pixel Mosaic Dissolve (`195vh`, [PixelToAboutReveal.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/components/studio/PixelToAboutReveal.tsx)):** Scrolling **down** advances a `<canvas>` loop that sweeps bottom-to-top using `smoothstep` easing + hash noise tiles while applying a soft feathered CSS `maskImage` over the CRT layer — revealing `AboutStage`.
3. **Orbital Work Showcase ([OrbitalWorkShowcase.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/components/work/OrbitalWorkShowcase.tsx) + [OrbitalStage3D.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/components/work/OrbitalStage3D.tsx)):** Sticky runway maps scroll progress `[0..4]` onto a tilted circular orbit (`wrappedDelta` lets index 4 peek above index 0 seamlessly) with CSS kinetic character transitions (`KineticProjectText`).
4. **Bottom Exit Runway (`1200vh`, `exitRunwayRef`):** Pulling up out of `#contact-stage` scrubs `exitProgressRef` `[0..1]`:
   - `evaluateStoryBeat(exitProgress)` (`src/lib/studio-camera.ts`) computes which beat is active (`cork-intro` → `cork-uxlb` → `cork-yses` → `cork-outreach` → `desk-poetry-intro` → `desk-poetry` across 5 folios),
   - `StudioCameraController.tsx` flies the 3D camera smoothly to each photocard and down to the desk,
   - `ScrollStoryOverlay.tsx` + `StoryWords.tsx` read CSS custom properties (`--veil`, `--enter`, `--exit`) mutated directly on `storyOverlayRef.current.style` — animating the blur spotlight and word-by-word reveals with zero React re-renders!

### E. Procedural Web Audio Foley ([AudioProvider.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/components/studio/AudioProvider.tsx))
- Zero `.mp3` fetches: synthesizes warm clicks, brass lamp pulls, cotton paper brushes, cassette latches, open/close harmonic breaths, and copy chimes on-the-fly with Web Audio `OscillatorNode` + `BiquadFilterNode` + shaped noise buffers.
- Uses a `35ms` cooldown per sound kind, `±4%` pitch micro-jitter, ultra-soft gains (`0.03–0.055`), never fires on hover/scroll, and stores your preference under `localStorage["studio-sound-muted"]` (toggled via `⌘K` → *"Turn Sound Effects Off/On"*).

### F. Styling & Darkroom Theme Gotcha ([globals.css](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/app/globals.css))
- Switching daylight ↔ darkroom simply flips `data-theme="daylight" | "darkroom"` on `<html>`, which swaps all semantic tokens (`--bg-wall`, `--ink-primary`, `--surface-chrome`, `--light-cone`, `--sx`/`--sy` cast shadow angles).
- Die-cut stickers use `.sticker-diecut` (8-way white CSS `drop-shadow` hugging transparent silhouettes) and `.sticker-badge` (glossy vinyl card border + `::after` diagonal sheen).
- **Important Chromium rule:** Never put Tailwind `transition-colors` on buttons whose background or text comes from custom CSS variables or `color-mix()` (`bg-.../80`) if theme toggles instantly — Chromium can freeze interpolated values mid-transition. Use solid `rgba(...)` CSS tokens like `--surface-chrome` without color transitions.

---

## 4. Long-Term Maintenance Playbooks

- **Add a 6th Flagship Project:** Append an entry to `flagshipProjects` in `src/data/projects.ts`, add its images to `public/images/`, and update the project count checks in `tests/unit/data-guardrails.test.ts` + UI counter (`"05"` if shown). Both `OrbitalWorkShowcase` and `/work/[slug]` pick it up automatically.
- **Edit/Add a Poem:** Edit `deskPoems` in `src/data/poetry.ts` (`STORY_TIMELINE.poemCount` in `src/lib/studio-camera.ts` should match `deskPoems.length` if you add or delete a poem).
- **Switch Seasonal Desk Theme:** Set `SEASON_OVERRIDE = "summer"` (or `"christmas"`, `"rainy"`, `"default"`) in [studio-season.ts](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/lib/studio-season.ts), then expand conditional props in `StudioWindow3D.tsx` or `DeskLeftProps3D.tsx`.
- **Update Resume PDF:** Replace `public/bryant-pena-resume.pdf` (and sync copy in `src/data/resume.ts`), then run `npm run generate:resume` / re-render `/images/resume-sheet-render.png` if the top-sheet visual needs updating.
- **Pre-Push Quality Gate (what CI runs):**
  ```bash
  ./node_modules/.bin/tsc --noEmit && npm run lint && npm run test:unit && npm run build
  ```

---

## 5. Pre-7 PM LinkedIn & Facebook Comeback Checklist

Before you post `https://brypena.com` at 7 PM tonight, here are the highest-leverage fixes to tackle next (in priority order):

1. **HIGH IMPACT — Add Social Preview Image (`og:image`) + `summary_large_image` in [layout.tsx](file:///Users/bry/Developer/Personal/Career/Portfolio/bry-design/src/app/layout.tsx):**  
   Right now `openGraph` has no `images` array and `twitter.card` is `"summary"`. When you paste `https://brypena.com` into LinkedIn or Facebook at 7 PM, it won't show a big hero thumbnail card! Capturing/designing a crisp **1200×630** preview image (e.g., `public/og-studio.jpg` or `.png` showing your sunlit 3D studio desk / CRT + wordmark) and wiring `openGraph.images` + `twitter.card: "summary_large_image"` will make every post look 10x more clickable.
2. **Commit & push the DevOps polish already waiting on `main`:**  
   Commit `.gitignore`, `next.config.ts`, `public/_headers`, `tests/unit/design-tokens.test.ts`, `public/brand/`, and `scripts/brand/`, then `git push` so GitHub Actions deploys the tightened security headers and brand SVGs cleanly.
3. **Verify your Cloudflare Redirect Rule live:**  
   Once you click **Deploy** on the Cloudflare Redirect Rule (`www.brypena.com/*` → `https://brypena.com/${1}`), verify with `curl -I https://www.brypena.com` and test `brypena.com` in LinkedIn's **Post Inspector** and Meta's **Sharing Debugger** right before 7 PM so LinkedIn/FB cache your brand-new preview card cleanly.
4. **Live smoke-check on desktop + mobile + remove stale worktree:**  
   Tap through `brypena.com` on your phone (390px) and desktop (full 3D + sound + resume download + email copy), and optionally remove `.worktrees/feat-studio-desk-portfolio` once everything you need is in `main`.
