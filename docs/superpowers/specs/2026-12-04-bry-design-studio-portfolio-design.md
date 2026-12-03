# Studio Desk — Design Specification

**Date:** 2026-12-04  
**Subject:** Justin Dayne Bryant Lunar Peña ("bry")  
**Target Artifact:** Personal Portfolio Website (`bry-design`)  
**Status:** Design Specification (Pre-Implementation)

---

## 1. Vision, Positioning & Audience

### 1.1 Identity & Core Moat
- **Subject:** Justin Dayne Bryant Lunar Peña ("bry") — B.S. Computer Science undergraduate at the University of the Philippines Los Baños (Expected July 2027), DOST-SEI S&T Undergraduate Scholar, Consistent President's & Dean's Honor Lister.
- **Positioning Anchor:** Deliberately bridges **Engineering, Design, AI, Empirical HCI, and Poetic Craft**—unified by noticing closely what others walk past and turning it into humane, working software. *(Final hero positioning phrase pending Bry's choice among the curated non-jargon directions.)*
- **The Tension to Capture:** High-agency technical builder meets soulful, empathetic artist. Neither a sterile corporate developer template nor an abstract art piece that hides engineering depth.
- **Locked Closing Line:** **`"Let's build a story, together"`** — bridging poetic point of view (`story`), real browser engineering (`build`), multiplayer collaboration (`together`), and community-founding warmth (`Let's`).

### 1.2 Target Audience & Strategic Guardrails
- **Primary Benchmark:** Calibrated to stop a **Dylan Field / Figma-caliber eye**—someone who values browser-native 60fps physics, inspectable rigor, playful geometric warmth, humane AI that preserves human judgment, and grassroots community builders—while remaining scannable in under 60 seconds for hiring managers and founders.
- **Explicit Anti-Cliché Rules:**
  - **No literal fake Figma UI clone:** Do not wrap the portfolio in faux layers panels, blue selection boxes, or copied toolbar chrome. Embody Figma's craft ethos natively through responsive pointer physics, inspectable structure, and zero-jank rendering.
  - **No generic bio openers:** Never open with *"Hi, I'm a passionate developer..."*
  - **No GWA display:** Omit GWA numbers everywhere on the site.
  - **Radical lifecycle honesty:** Clearly distinguish live deployed products, validated UX case studies, and in-progress/simulation concepts without inflating metrics.

---

## 2. Spatial Narrative & 4-Act Camera Choreography

The portfolio is staged as a **2.5D Layered Physical Studio Desk** using staggered Z-planes (`Wall: 0.35x`, `Monitor: 1.0x`, `Desk & Papers: 1.25x` scroll depth + subtle `gsap.quickTo` cursor parallax capped at `±12px`) synchronized via **Lenis** and **GSAP `ScrollTrigger`**.

```text
          [ Pullable Lamp Cord — Daylight Studio ↔ After-Hours Darkroom ]
                                          │
   ┌──────────────────────────────────────┼──────────────────────────────────────┐
   │  ACT 2: THE LIVELY WALL (Pan Up)     ▼                                      │
   │  3 Community Photobooth Clusters (UXLB · YSES · Los Baños) + Personal Life  │
   ├─────────────────────────────────────────────────────────────────────────────┤
   │  BOOT → HERO & ACT 1: THE MONITOR (Center → Full-Bleed Portal)              │
   │  ┌───────────────────────────────────────────────────────────────────────┐  │
   │  │ Loads zoomed in → Zooms OUT to reveal Studio → Scroll zooms BACK IN   │  │
   │  │ dissolving glass sheen into crisp full-bleed Flagship 5 + Craft Index │  │
   │  └───────────────────────────────────────────────────────────────────────┘  │
   ├─────────────────────────────────────────────────────────────────────────────┤
   │  ACT 3: THE TWO-SIDED DESK (Pan Down → Pan Right)                           │
   │  [3A Left/Center: Printed Cotton-Bond Resume] → [3B Right: Poetry/Books/Tape]│
   ├─────────────────────────────────────────────────────────────────────────────┤
   │  ACT 4: BACK TO THE MONITOR (Finale)                                        │
   │  Screen softly returns with subtle glass glow:                              │
   │  "Let's build a story, together" + Direct Contact & Links                   │
   └─────────────────────────────────────────────────────────────────────────────┘
```

### 2.1 Opening Boot → Zoom-Out Reveal & Hero Typography
- **Boot-as-Story Preloader:** Visitors land **already zoomed 100% into the monitor screen** (subtle optical glass and subpixel sheen active). For `0.9s–1.3s`, while web fonts, studio textures, and wall images preload, the screen displays a quiet, understated poetic wake-up beat with a hairline progress indicator.
  - Clicking, scrolling, or pressing any key skips the beat immediately.
  - Bypassed automatically on repeat visits within the same browser session (`sessionStorage`) and under `prefers-reduced-motion: reduce`.
- **Zoom-Out Establishing Reveal:** Once assets are ready, the camera smoothly zooms and pans **out** to reveal the full Studio Desk—overhead pull-cord lamp hanging into the top frame, pinned photo edges above, and desk surface below.
- **Hero Typography Hybrid:**
  - **Rear Wall Z-Plane (Tonal Monumental Type):** Large architectural display typography (`BRYANT PEÑA`) set in low-contrast embossed tonal ink (~8–10% contrast against the matte plaster wall in Daylight; subtly grazed by the overhead tungsten cone in Darkroom) to amplify 2.5D separation during the zoom-out without creating visual noise.
  - **Inside the Monitor (Minimalist Editorial Focal Point):** Generous whitespace and crisp, thin `Plus Jakarta Sans` positioning copy.

### 2.2 Pullable Overhead Studio Lamp & 3-Layer Real Lighting Stack
- **Interactive Cord Physics:** An overhead lamp fixture with an SVG quadratic-Bézier pull cord and draggable bead hangs from the top edge (`GSAP Draggable`, plus click/tap support and keyboard shortcut `L`). Pulling down past the activation threshold snaps back via `elastic.out` physics and toggles `[data-theme="daylight"]` ↔ `[data-theme="darkroom"]`.
- **3-Layer Lighting Stack (Daylight Studio ↔ After-Hours Darkroom):**
  1. **Volumetric Light Cone:** Soft radial / `@paper-design/shaders-react` (`GodRays`) beam originating from the shade (`mix-blend-mode: screen`), illuminating wall and desk planes underneath.
  2. **Directional Cast Shadows & Rim Highlights:** CSS custom-property light vector (`--sx`, `--sy`) shifts cast shadows away from the bulb and adds warm top-edge rim highlights across wall prints, monitor bezel, and cassette shells.
  3. **Ambient Falloff & Paper Dimming:** Darkroom corners fall into rich espresso-obsidian vignette while physical paper objects (`120gsm` resume, photo borders, poetry sheets) dim gracefully under ambient shadow and brighten locally inside the light pool—eliminating glaring white rectangles.
- When zoomed full-bleed inside Act 1, the hanging cord tucks into a compact, unobtrusive top-bar lamp toggle so reading case studies is never obstructed.

### 2.3 Zero-Trap Floating Room Jump Bar
- A quiet persistent bottom pill (`Studio · Work · Wall · Desk · Story`) displays active room state and invokes `lenis.scrollTo(...)` to glide directly to any settled Act in under `1s`. Busy reviewers or hiring managers are never trapped in a mandatory scroll sequence.

### 2.4 Act-by-Act Choreography
1. **Act 1 — Inside the Monitor (Work Showcase):**
   - Roughly one viewport of scroll drives a **Clip-Path Portal Zoom**: the full work interface is rendered at native `100%` viewport resolution from the start and revealed via `clip-path: inset(...)` while the outer bezel frame expands outward and fades away.
   - **Safari Sharpness Rule:** Never scale small DOM text up via `transform: scale()` during zoom (prevents bitmap raster blur). Scaling/clipping the viewport wrapper keeps all typography razor-sharp.
   - The optical glass sheen and subpixel overlay (`pointer-events: none`) dissolve to `opacity: 0` once full-bleed, leaving clean, native vertical scrolling through the **Flagship 5** and **Engineering & Craft Index**.
2. **Act 2 — The Lively Personal Wall (`Co-Authors`):**
   - Scrolling past the Craft Index glides the monitor down out of frame and pans the camera upward onto the warm limewash wall.
   - **Primary Scroll Focus (3 Community Photobooth Clusters):**
     1. **UXLB (UX Elbi)** — *Co-Founder & Internal Affairs Committee* (Sep 2026–Present): First UX organization in the UP System (34 members); architected its inaugural 4-week, 3-phase human-centered onboarding pipeline for 35 applicants, behavioral facilitation frameworks, and cohort rotation matrices.
     2. **YSES (Young Software Engineers' Society)** — *Head of Human Resources* (May 2026–Present) & former *Programs Committee Head*: Steers 65+ engineering trainees, 50+ mentees, 100+ active residents, and 500+ alumni mentorship pipelines; previously directed nationwide Practicum/Job Fair and HackFest convening 300+ participants.
     3. **Los Baños Community Outreach (CHE UPLB)** — *Overall Activity Head* (Oct–Dec 2025): Led a 30-member team delivering an interactive multimedia learning experience for 10,000+ children (ages 7–9), driving ~90% waste-sorting improvement and transferring self-sustaining story curricula to the Modern Kubo Library and barangay partners.
   - Hovering or tapping any strip lifts it off the wall with `--spring-paper` tilt, expands its directional shadow, and reveals a concise 3-line human caption (Role · Scale · Human Lesson).
   - **Ambient Personal World (Outside Scroll Flow):** Surrounding the three clusters—adding genuine personal warmth without lengthening scroll—are optional pinned snapshots (family & friends, cats, a cooked dish, UX+ Conference badge), trailing corner houseplant leaves, and curved matte sticky notes.
3. **Act 3 — The Two-Sided Desk (Pan Down → Pan Right):**
   - **Act 3A — Clean Side (Left/Center): Printed Cotton-Bond Resume Sheet:**
     - Camera pans down from the monitor onto a crisp `120gsm` cotton-bond printed sheet detailing verified work experience (`QE 360`, `Kubo Community`, `UX Society ADMU`, `Pru Life UK`), leadership (`UXLB`, `YSES`, `CHE UPLB`), honors & certifications (`ICHEC 2026 Short Paper`, `UX University 2025 Top 5 National Finalist`, `UX+ Conference 2025`, `DOST-SEI S&T Scholar`, `President's & Dean's Honor Lister`, `De La Salle Lipa STEM Highest Honors`, `Best Game 2025`), and core technical/research stack.
     - A metallic corner paperclip holds an accessible **`Download PDF`** action.
   - **Act 3B — Messy Soulful Side (Horizontal Pan Right):**
     - **Draft Poetry Sheets:** Loose rough-tooth cream archival paper featuring **breathing scroll stanzas + 60fps cursor-sensitive concrete poetry** (rendered in `Playwrite DE Grund` fineliner tuning alongside optional real handwritten ink SVGs).
     - **Published Books / Anthologies (PubHTML5 & Unpublished Desk Books):** Tactile linen-bound physical book covers/spines resting on the desk (`0 KB` of third-party PubHTML5 scripts loaded upfront). Includes Bry's two published PubHTML5 titles (`https://pubhtml5.com/yinjr/pden/` → embed `https://online.pubhtml5.com/yinjr/pden/`; `https://pubhtml5.com/yinjr/ldoe/` → embed `https://online.pubhtml5.com/yinjr/ldoe/`) plus local unpublished book candidates (`ANTH 150 - Food Anthology.zip` [8 PNG spreads], `ANTH 150 - Food Log (2).zip` [8 PNG spreads], `Pena_RAWS_SAS1.pdf` [8 pages]) pending agnostic edits to remove personal dedications and academic framing. Clicking a PubHTML5 book opens a custom studio reading-lamp modal that lazy-mounts:
       ```html
       <iframe
         src="https://online.pubhtml5.com/yinjr/<book-id>/"
         allow="fullscreen"
         allowFullScreen
         scrolling="no"
         referrerPolicy="no-referrer-when-downgrade"
       />
       ```
       and unmounts completely on close (`Esc` or backdrop click). Modal header includes an `"Open on PubHTML5 ↗"` escape link; mobile (`< 640px`) expands to `95dvh × 100dvw` with `overscroll-behavior: contain` and a prominent `"Read Fullscreen ↗"` action. Deployment CSP allows `frame-src https://online.pubhtml5.com`. *(Note: automated `curl` against both PubHTML5 URLs hit Cloudflare protection, so Bry will supply titles/covers and verify public iframe embed status in-browser.)*
     - **Smoked-Acrylic Cassette Tapes (Song Covers & Recordings):** Click-to-play Web Audio API deck integrated with a persistent root-layout audio provider so music continues playing cleanly even if a visitor opens a `/work/[slug]` route. Spinning tape reels animate during playback; strictly click-to-play (zero autoplay).
     - **Ambient Desk Artifacts (Outside Scroll Flow):** Handwritten signature (`Pena_Handwritten.jpeg`), folded note scraps, and subtle personal props.
4. **Act 4 — Back to the Monitor (Finale):**
   - Camera lifts back onto the softly glowing monitor (subtle glass sheen and warm darkroom edge glow restored).
   - Centered in generous whitespace sits **`"Let's build a story, together"`** with subtle damped-spring cursor sensitivity, paired directly below with one-click **Copy Email** (`jlpena1@up.edu.ph`), **Download Resume PDF**, **GitHub**, **LinkedIn**, and a quiet **Back to Top / Lamp** control.

---

## 3. Information Architecture & Case Study System

### 3.1 Flagship 5 (Dedicated Routes `/work/[slug]`)
Each flagship project renders as a scannable editorial spread inside Act 1 (**Index · Title · Lifecycle Badge · Human Hook · Role · Key Proof · Framed Visual**) and links to a standalone shareable route (`/work/kubo`, `/work/tara`, `/work/binhi`, `/work/justifui`, `/work/agap-ckd`). Clicking **`"← Back to Studio"`** restores scroll directly inside Act 1 without replaying the opening boot sequence.

| # | Project | Lifecycle Badge | Exact Role | Verified Proof / Core Research Question | Inline Interactive Miniature |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | **Kubo Community** | `LIVE · DEPLOYED` | Co-Founder & Product Lead | Scaled organically to **1,943+ unique users** and **2,844+ Clarity telemetry sessions** (97.2% engagement depth); diagnosed Web Vitals (LCP 4.07s, INP 360ms) & JS FileReader/WebView faults to cut discovery latency by **80%**; 3-wave usability evaluation ($N=11$, 75.5 SUS, 9.3/10 LTR); **Accepted Short Paper at ICHEC 2026 (13.5% of 126 submissions)**. | **Telemetry Before/After Scrub:** Interactive toggle revealing mobile faults hidden in desktop review alongside latency drops. |
| **02** | **tarâ!** | `UX CASE STUDY · VALIDATED` | Lead UX Researcher & Product Designer | Contextual inquiry into the UPLB student food ecosystem (₱80/day budget constraints) → dual-mode *Labas/Luto* architecture; counterbalanced within-subjects study ($N=16$, Wilcoxon Signed-Rank, Raw NASA-TLX, SEQ) validating **53% reduction in task time** ($M = 120.64\text{s}$ vs. $257.89\text{s}$) and significant workload drops ($p < .001$). | **Labas / Luto Constraint Switcher:** Live tiny toggle showing how real budget, kitchen access, and time constraints reshape food matches. |
| **03** | **Binhi** | `UX CASE STUDY · VALIDATED` | Lead UX Researcher & Product Designer | **National Finalist (Top 5 / 40+ teams)** at UX University 2025: Shifting Tides; 6-week solo UX study for Filipino upper primary students (ages 10–12); 10 moderated remote usability tests achieving **90% engagement lift**, **100% task completion**, and **100% quiz accuracy**. | **Usability Iteration Strip:** Interactive comparison of prototype revisions validated during moderated testing with kids. |
| **04** | **JustifUI** | `RESEARCH PoC · IN PROGRESS` | Lead Researcher, Product Designer & Systems Architect | *Core Question:* Can neuro-symbolic verification—pairing live Playwright browser inspection (DOM, computed CSS, WCAG rules) with LLM citation guardrails—eliminate hallucinated AI UI critiques while preserving designer judgment? *(Framed honestly around architecture, heuristic checks, and planned evaluation—zero fabricated testing metrics.)* | **Citation Grounding Contrast:** Flip between a generic screenshot-based AI critique and JustifUI's live DOM-node & WCAG-rule grounded feedback. |
| **05** | **AGAP-CKD** | `SYSTEMS CONCEPT · PJDSC 2026` | Product Designer & UX Researcher | *Core Question:* How do you design a climate-aware H3-geospatial CKD triage workspace so editable *Plan* budget/model scenarios never silently overwrite approved clinical screening *Worklists*? *(Framed honestly as a simulation-based hackathon proof of concept using synthetic patient data—zero clinical deployment claims.)* | **Plan vs. Worklist Boundary Toggle:** Interactive state preview demonstrating how draft scenarios stay isolated from saved clinical rounds. |

### 3.2 6-Beat Anti-Bootcamp Poetic Case Study Spine
Every `/work/[slug]` page replaces generic Double-Diamond padding with a tight, executive-scannable 6-beat spine:
1. **The Human Tension:** Two empathetic sentences naming who was stuck and why it mattered.
2. **Frontmatter & Honest Status Strip:** Lifecycle badge (`LIVE · DEPLOYED`, `UX CASE STUDY · VALIDATED`, `RESEARCH PoC · IN PROGRESS`, or `SYSTEMS CONCEPT`), explicit **"I owned"** vs. **"Collaborators"**, timeline, tools/methods, and either **Verified Outcomes** (*Kubo, tarâ!, Binhi*) or **Core Hypothesis + Current Standing** (*JustifUI, AGAP-CKD*).
3. **The Live Miniature:** Lightweight, immediate browser-native interaction proving the central insight in 10 seconds.
4. **Constraints & Roads Not Taken:** 2–3 tight blocks documenting real constraints, rejected alternatives, and why the chosen path held.
5. **Evidence, Craft & Messy Middle:** Annotated UI screens, edge cases, telemetry/empirical findings (*Kubo, tarâ!, Binhi*) or architectural schematics and feasibility progress (*JustifUI, AGAP-CKD*).
6. **Hindsight & Closing Poetic Line:** Honest reflection or next validation milestone, closing with one quiet poetic line before *Next Work* / *Back to Studio*.

### 3.3 Compact Engineering & Craft Index
Directly below the Flagship 5 inside Act 1 sits a tight single-column expandable index proving full-stack and computer-science depth without visual bloat:
- **QE 360** — *Software Developer (Flutter Consultant)*: High-priority beta sprint shipping 5+ major feature enhancements, resolving 15+ bugs, and building regression/smoke test suites that caught 5+ critical bugs and 10+ UX defects pre-release.
- **Tuklas** — *Project Lead & Full Stack Developer*: Flutter + Firebase travel app with buddy similarity-search algorithm and location-based map API; deployed production APK to 100+ initial testers.
- **Anico** — *Project Lead, Full Stack & UX/UI*: MERN farm-to-table marketplace for the Department of Agriculture supporting direct farmer-to-consumer sales and 100+ concurrent user sessions.
- **Campus Connect** — *Project Lead, Full Stack & UX/UI*: React Native + Firebase/Supabase lost-and-found reporting app built with Figma MCP and Claude Code, cutting admin logging time by 60%.
- **LOLCODE Interpreter** — *Full Stack Developer*: Python compiler pipeline (lexical, syntax, semantic analysis) achieving 100% execution across 20+ scripts and 30% lower AST parsing overhead.
- **PassengerRush** — *Developer*: JavaFX top-down pixel-art campus transit simulation awarded *Best Game 2025*.

---

## 4. Design System Tokens (Zero Serif · 6 Physical Materials)

### 4.1 Adaptive Color & Lighting Tokens
No pure `#FFFFFF` or `#000000` anywhere. Darkroom paper surfaces dim intentionally under ambient darkness and brighten locally inside the lamp cone. Interactive terracotta text uses a dedicated high-contrast ink stop (`>= 5.2:1` WCAG AA).

| Category | Token | Warm Daylight Studio (`[data-theme="daylight"]`) | After-Hours Darkroom (`[data-theme="darkroom"]`) | Role |
| :--- | :--- | :--- | :--- | :--- |
| **Backdrops** | `--bg-wall` | `#F3EFE8` (Archival Bone) | `#11100F` (Espresso-Obsidian) | Limewash wall backdrop |
| | `--bg-wall-mottle` | `#EBE4D9` | `#181614` | Low-frequency wall plaster variation |
| | `--bg-desk` | `#E6DDD0` (Warm Travertine) | `#191715` (Oiled Dark Walnut) | Studio desk plane |
| | `--bg-desk-recess` | `#DDD2C2` | `#141210` | Recessed mat / tray wells |
| | `--light-cone` | `radial-gradient(circle at 22% 0%, rgba(255,252,245,0.55), transparent 62%)` | `radial-gradient(circle at var(--lamp-x) var(--lamp-y), rgba(255,214,153,0.22) 0%, rgba(255,196,120,0.07) 38%, transparent 72%)` | North daylight vs. warm tungsten beam |
| **Materials** | `--surface-photo-matte` | `#FAF8F4` | `#E3DCD1` | Semi-gloss photo print border |
| | `--surface-resume` | `#FBF9F5` | `#ECE5D9` | `120gsm` cotton-bond printed resume |
| | `--surface-poetry` | `#F4EDE0` | `#231F1B` (ambient) / `#DFD6C6` (lit) | Rough-tooth cream draft paper |
| | `--surface-washi` | `rgba(232, 219, 198, 0.72)` | `rgba(186, 160, 128, 0.34)` | Translucent torn masking/washi tape |
| | `--surface-acrylic` | `rgba(34, 31, 28, 0.78)` | `rgba(22, 20, 18, 0.84)` | Smoked-acrylic cassette shell |
| | `--surface-popover` | `rgba(247, 243, 236, 0.92)` | `rgba(28, 25, 22, 0.92)` | Room HUD & utility popovers |
| **Ink** | `--ink-primary` | `#171614` | `#F2ECE2` | Headlines, prose, primary UI |
| | `--ink-secondary` | `#5E5A54` | `#ABA397` | Captions, sub-roles, secondary copy |
| | `--ink-muted` | `#847E75` | `#736C63` | Folios, EXIF metadata, disabled states |
| | `--ink-poetry` | `#24211E` | `#EAE2D4` / `#24211E` (on lit sheet) | Concrete poetry ink |
| | `--ink-on-paper` | `#171614` | `#1A1816` | High-contrast ink locked onto paper |
| **Accents** | `--accent-brand` | `#C26D3A` | `#D98852` | Active indicators, cassette hubs, filament |
| | `--accent-ink` | `#9E5225` | `#E59C68` | Accessible inline links & small text |
| | `--accent-soft` | `rgba(194, 109, 58, 0.12)` | `rgba(217, 136, 82, 0.16)` | Active pill tint & highlights |
| **Borders & Depth** | `--border-hairline` | `rgba(23, 22, 20, 0.10)` | `rgba(242, 236, 226, 0.10)` | Dividers, resume rules |
| | `--border-paper-edge` | `rgba(23, 22, 20, 0.14)` | `rgba(0, 0, 0, 0.45)` | Paper cut-edge definition |
| | `--border-desk-seam` | `rgba(116, 101, 84, 0.22)` | `rgba(255, 220, 170, 0.08)` | Wall-to-desk horizon seam |
| | `--rim-acrylic` | `rgba(255, 250, 242, 0.28)` | `rgba(255, 214, 153, 0.24)` | Bevel highlight on smoked acrylic |
| | `--shadow-contact` | `0 1px 2px rgba(23,20,16,0.12)` | `0 1px 3px rgba(0,0,0,0.55)` | Immediate surface ambient occlusion |
| | `--shadow-resting` | `calc(var(--sx)*1px) calc(var(--sy)*1px) 12px -2px rgba(32,26,18,0.10), 0 2px 4px rgba(32,26,18,0.06)` | `calc(var(--sx)*1.4px) calc(var(--sy)*1.4px) 22px -2px rgba(0,0,0,0.62), 0 2px 6px rgba(0,0,0,0.45)` | Directional resting cast shadow |
| | `--shadow-lifted` | `calc(var(--sx)*2.5px) calc(var(--sy)*2.5px) 32px -4px rgba(32,26,18,0.16), 0 8px 16px -4px rgba(32,26,18,0.09)` | `calc(var(--sx)*3px) calc(var(--sy)*3px) 44px -4px rgba(0,0,0,0.78), 0 12px 24px -6px rgba(0,0,0,0.55)` | Lifted/hovered object cast shadow |
| | `--rim-light-lamp` | `inset 0 1px 0 rgba(255,255,255,0.65)` | `inset 0 1px 0 rgba(255,214,153,0.18), 0 0 24px rgba(255,198,122,0.06)` | Lamp-facing specular edge catch |

### 4.2 Typography System (Strictly Zero Serif)
- **Primary Display, UI & Prose — `Plus Jakarta Sans` (Variable `wght 200–800`):** Clean minimalist rounded-humanist sans-serif. Because it has no `opsz` axis, display sizes compensate with tight tracking (`-0.035em` at `--type-display: clamp(2.25rem, 4.5vw, 3.75rem)` `700`; `-0.025em` at `--type-h1: clamp(1.5rem, 2.4vw, 2.125rem)` `600`; `-0.005em` at `--type-body: 0.9375rem–1rem` `400`, `1.62` line-height).
- **Technical, Archival & Printed Resume Metadata — `IBM Plex Mono` (`400`, `500`, `400i`):** Tabular numerals (`tabular-nums`) for resume dates, case-study frontmatter, EXIF stamps, and poetry folio labels (`0.6875rem–0.75rem`, tracking `0.06em–0.08em`).
- **Handwritten Poetry System (Two-Tier Hybrid):**
  - **Tier 1 (Live-Typeset Drafts & Margin Notes):** **`Playwrite DE Grund`** (variable `wght 100–400`, unjoined clean print handwriting) dialed to **`wght: 170–230`** for delicate `0.3mm` fineliner poise.
  - **Tier 2 (Hero Concrete Poems):** Authentic handwritten ink SVGs / 2x alpha masks (`fill="currentColor"` + `mix-blend-mode: multiply` in Daylight so paper grain breaks through ink strokes, paired with visually-hidden `<p class="sr-only">` text for accessibility and copy-paste).
- **60fps Concrete Poetry Engine:**
  - Group concrete phrases into `<g data-phrase>` or `<span>` word chunks (preserving clean spatial silhouettes).
  - Measure and cache phrase bounding rects **only on mount, resize, and settled layout changes** (never inside animation frames).
  - Inside a single shared `requestAnimationFrame` loop, compute pointer distance within a `160px` falloff radius and apply damped Hooke's-law spring drift (`3px–7px`) + subtle `Playwrite DE Grund` weight bloom (`185 → 255`), pausing automatically offscreen and disabling under `prefers-reduced-motion`.

### 4.3 Per-Element Materiality Recipes (6 Distinct Surfaces)
To guarantee 60fps, procedural SVG `feTurbulence` textures are pre-encoded as cached CSS Data-URI tiles on static pseudo-elements (`2.5%–6.5%` opacity)—never live SVG filters on animated nodes—combined with real scanned photographic WebP textures.

1. **Limewash Studio Wall:** `--bg-wall` + subtle radial `--bg-wall-mottle` clouds + `--grain-wall` (`baseFrequency="0.045"`, `numOctaves="3"`) + chalk dust overlay, dead-matte (`0` specular), fading into `--border-desk-seam`.
2. **Semi-Gloss Photo Prints + Torn Washi Tape:** `--surface-photo-matte` border (`radius: 1px`, `1px` edge, diagonal satin sheen `linear-gradient(128deg, ...)` shifting on hover) pinned with `--surface-washi` strips featuring jagged polygon `clip-path` edges, `backdrop-filter: blur(0.75px)`, and `mix-blend-mode: multiply`.
3. **Matte Studio Desk:** `--bg-desk` + subtle `4%` front-edge depth gradient + `--grain-desk` (`baseFrequency="0.78"`, `3.5%` opacity) + `1px` top horizon catch-light seam.
4. **120gsm Cotton-Bond Printed Resume:** `--surface-resume`, crisp `1.5px` corners, `--grain-cotton` (`3%` opacity), bottom-right skewed paper-lift shadow, hairline rules, and metallic corner paperclip.
5. **Rough-Tooth Cream Draft Poetry Paper:** `--surface-poetry`, `2px` soft deckle edge, subtle edge vignette, `--grain-rough-paper` (`6.5%` opacity), natural `-0.8°` to `+0.8°` resting angles.
6. **Smoked-Acrylic Cassette Shell:** `--surface-acrylic`, `8px` molded radius, `backdrop-filter: blur(10px) saturate(115%)`, recessed `2px` tape window, sharp top bevel (`--rim-acrylic`), diagonal acrylic glare streak, paper J-card strip, and terracotta spool hubs.

### 4.4 Unified Motion Tokens
- `--spring-paper`: `stiffness: 260, damping: 26, mass: 0.85` (`280ms` airy settle, zero overshoot) — photo prints, draft sheets.
- `--spring-object`: `stiffness: 190, damping: 25, mass: 1.25` (`420ms` grounded inertia) — cassettes, book reader modal, drawers.
- `--ease-tactile`: `cubic-bezier(0.16, 1, 0.3, 1)` (`180ms`) — hover lifts, button detents, cassette transport clicks.
- `--ease-lamp`: `cubic-bezier(0.32, 0.72, 0, 1)` (`520ms`) — tungsten filament warm-up/cool-down across lighting tokens.
- `--ease-ink-breath`: `cubic-bezier(0.37, 0, 0.63, 1)` (`6500ms` loop / `700ms` reveal) — scroll-linked breathing poetry cadence.

---

## 5. Technical Architecture, Production Process & Verification

### 5.1 Production Craft Stack
- **Core App:** **Next.js (App Router) + React + TypeScript + Tailwind CSS** — persistent root layout keeps Web Audio playback alive across `/work/[slug]` route transitions and renders native interactive case-study miniatures. *(Framer is excluded due to layout-override conflicts with custom 2.5D camera physics and route-change audio unmounting.)*
- **Camera Rig & Scroll Choreography:** **GSAP (`ScrollTrigger`, `SplitText`, `Draggable`, `Inertia`) + Lenis (`lenis/react`)** synchronized via `gsap.ticker` with `lagSmoothing(0)`.
- **UI & Shared-Element Springs:** **Motion (`motion/react`)** for `layoutId` transitions, modal springs, and interactive miniature controls.
- **Optical Shaders:** **`@paper-design/shaders-react`** (`GodRays` for lamp cone / subtle screen sheen, paused offscreen via Intersection Observer). *(Unicorn Studio and Spline are excluded to avoid SaaS template glare and heavy 3D mesh payloads.)*
- **Living Studio Props (Rive CLI + RML & SVG/GSAP):** Primary workflow uses **Rive CLI + RML (Rive Markup Language)** (`rive` CLI prompt/script-to-`.riv` generation, live local preview, and `rive push`/`pull` sync) alongside `@rive-app/react-canvas` to author interactive state-machine props directly from the terminal (hanging lamp cord sway/filament, spinning cassette reels, ambient plant sway), backed by crisp SVG/GSAP defaults.
- **External Craft Asset & Foley Sources:** Real scanned textures from **Texturelabs** (paper, masking tape, film frames), **ambientCG** & **Poly Haven** (matte wood, linen, plaster), procedural micro-noise via **fffuel**, and click-only tactile foley via **Freesound (CC0)** / **Mixkit** / **soundcn** played through a persistent **Web Audio API** provider.

### 5.2 Modular Directory Boundaries
```text
src/
├── app/
│   ├── layout.tsx              # Persistent fonts, AudioProvider, StudioLamp state
│   ├── page.tsx                # 4-Act Studio Desk home experience
│   └── work/[slug]/page.tsx    # Dedicated shareable 6-beat case studies
├── data/                       # Typed, zero-code-edit content drop-ins
│   ├── projects.ts             # Flagship 5 data + honest status metadata
│   ├── craft-index.ts          # QE 360, Tuklas, Anico, Campus Connect, LOLCODE, PassengerRush
│   ├── wall.ts                 # UXLB, YSES, Los Baños clusters + personal pins
│   ├── resume.ts               # Printed cotton-bond resume data + PDF path
│   ├── poetry.ts               # Concrete poems (Playwrite DE Grund + optional SVG ink paths)
│   ├── books.ts                # PubHTML5 titles, covers, online.pubhtml5.com URLs
│   └── cassettes.ts            # Song cover audio tracks & cassette metadata
└── components/
    ├── studio/                 # BootSequence, CameraRig, StudioLamp, MonitorPortal, RoomNav, AudioProvider
    ├── wall/                   # WallStage, PhotoboothStrip, PersonalPin, AmbientWallProps
    ├── desk/                   # DeskStage, PrintedResumeSheet, ConcretePoemSheet, BookStack, PubHtml5Modal, CassettePlayer
    └── work/                   # FlagshipGrid, CraftIndex, CaseStudySpine, Miniatures/*
```

### 5.3 Responsive Mobile (`< 768px`) & Accessibility Strategy
- `gsap.matchMedia()` splits desktop 2.5D spatial camera choreography from mobile (`< 768px`) vertical **"Room Cuts"**:
  - Preserves every act cleanly without tiny zoomed frames or horizontal scroll traps: Monitor Work → Swipeable Lively Wall → Printed Resume Sheet → Messy Desk (Concrete Poetry, Books, Cassettes) → `"Let's build a story, together"`.
  - Lamp toggle remains pinned in a lightweight top control; Room Jump Bar stays accessible.
- **Reduced Motion (`prefers-reduced-motion: reduce`):** Bypasses boot animation, disables scroll-pinning, parallax drift, cursor-proximity letter physics, and ambient breathing loops, falling back to `150ms` opacity/color cross-fades.
- **Keyboard & Screen Readers:** Full tab order across desk/wall artifacts, `L` toggles lamp, `Esc` closes book/cassette overlays, and every SVG concrete poem carries synchronized accessible DOM text.

### 5.4 5-Gate Studio Production Process & Acceptance Criteria
1. **Gate 1 — Spec Approval:** Sign-off on this design specification.
2. **Gate 2 — Greybox Camera & Lamp Prototype:** Wireframe `Boot → Zoom-Out → Clip-Path Monitor Portal → Wall → 2-Sided Desk → Finale` + Pullable Lamp + Room Jump Bar. *Gate passes only when Safari renders zoomed text with zero raster blur and scroll scrubs at 60fps.*
3. **Gate 3 — Asset & Content Assembly:** Optimize oversized local media (`10.06 MB` / `3.11 MB` photos) to crisp WebP/AVIF, normalize `600` file permissions to `644`, wire typed `src/data/` modules, and integrate supplied human assets.
4. **Gate 4 — Materiality, Miniatures & Concrete Poetry Pass:** Apply 6 surface textures, 3-layer lamp shadows, `GodRays`/sheen, PubHTML5 lazy-mount modal, persistent cassette player, 5 inline case-study miniatures, and cached-rect concrete poetry physics.
5. **Gate 5 — Cross-Browser & Craft QA:**
   - **Safari + Chrome Check:** Zero blurry text during monitor zoom; `mix-blend-mode` renders cleanly on paper and ink.
   - **Performance Check:** Zero synchronous `getBoundingClientRect()` calls inside animation frames; initial bundle free of third-party PubHTML5 scripts.
   - **Accessibility & Contrast:** All daylight & darkroom text passes WCAG AA; audio strictly user-initiated; keyboard shortcuts (`L`, `Esc`, `Tab`) verified.
   - **Mobile Check:** Clean Room Cuts at `375px` and `390px` viewports; PubHTML5 modal provides near-fullscreen view + external fallback link.

---

## 6. Human-Only Asset Supply Checklist

### 6.1 Already Available & Staged in Workspace (Ready After Optimization)
- **Newly Staged Visuals (`content/incoming/`):**
  - `JustifUI`: `justifui-overlay.png`, `justifui-workspace.png`
  - `AGAP-CKD`: `agap-ckd-mobile-check.png`, `agap-ckd-laguna-map.png`
  - Concrete Poetry Style Reference: `concrete-poetry-reference.png`
- **Flagship Work Media (`/Users/bry/Developer/Personal/Portfolio/media/`):**
  - `Kubo`: `kubo-admin-dorm-details.png`, `kubo-admin-dorm-listing.png`, `kubo-room-type-selection.png`
  - `tarâ!`: `tara-app-1.png` through `tara-app-4.png`
  - `Binhi`: `binhi-app-preview.jpeg`, `binhi-pitch-presentation.jpeg`, `binhi-pitch-slide.jpeg`
- **Craft Index Media (`/Users/bry/Developer/Personal/Portfolio/media/`):**
  - `Anico` (3 JPEGs), `Tuklas` (2 PNGs), `Campus Connect` (1 PNG), `PassengerRush` (1 JPEG)
- **Wall Community Photos (`/Users/bry/Developer/Personal/Portfolio/media/`):**
  - `YSES` & `Los Baños Outreach` (11 photos across PFJF, HackFest, HR, Programs, children's workshops)
  - `UX+ Conference 2025` (3 photos: badge + 2 event photos)
- **Desk Foundations, Writing & Books:**
  - Poems archive (10 poems saved verbatim from Google Docs tab `t.0`): `content/writing/poems-archive.md`
  - PubHTML5 embed endpoints logged: `https://online.pubhtml5.com/yinjr/pden/` and `https://online.pubhtml5.com/yinjr/ldoe/`
  - Local unpublished books in `/Users/bry/Downloads/`: `ANTH 150 - Food Anthology.zip` (8 PNG spreads), `ANTH 150 - Food Log (2).zip` (8 PNG spreads), `Pena_RAWS_SAS1.pdf` (8 pages)
  - Handwritten signature: `/Users/bry/Developer/Personal/Portfolio/Pena_Handwritten.jpeg`
  - Paper grain reference: `/Users/bry/Developer/Personal/Portfolio/site/public/textures/paper-grain.png`
  - Recommended Resume PDF candidate: `/Users/bry/Documents/Career/Resumes/applications/2026-11_Figma_ProductDesign/Pena_Resume_Figma_ProductDesign.pdf` (1-page, most well-rounded across Design Systems, HCI Research, Responsible AI, Frontend/Code, Founder, and Leadership; zero GWA)

### 6.2 Must-Have From Bry Before Final Launch *(Build Uses Clean Typed Slots First)*
1. **Positioning & Resume Privacy Check:** Confirm which non-jargon positioning direction replaces the retired hero label, and confirm whether the high-level employer line in `Pena_Resume_Figma_ProductDesign.pdf` is approved for the public PDF download or should be redacted in a public copy.
2. **PubHTML5 Titles, Covers & Public Verification:** Book titles, 1–2 line notes, and cover images for `yinjr/pden` and `yinjr/ldoe`, plus browser confirmation that both are set to Public with toolbar clutter trimmed.
3. **Unpublished Book Edits (`ANTH 150` & `SAS 1`):** Agnostic versions once personal dedications and academic framing are removed.
4. **Poetry Curation & Optional Handwriting Scans:** Confirm which poems from `content/writing/poems-archive.md` appear on the Desk (keeping deeply vulnerable private pieces out unless explicitly approved) plus any newly found drafts or handwritten scans.
5. **Personal Wall Starter Set + Portrait:** 1 portrait photo of Bry plus 3–5 personal life photos (UXLB founding/workshops, family/friends, cats, cooking, Los Baños scenery).

### 6.3 Drop-In Anytime Later *(Non-Blocking)*
- **Cassette Song Covers:** `.mp3` or `.m4a` clips (`128–192 kbps`) + track titles, original artists, and 1-line notes.
- **Optional Craft Screenshots:** `QE 360` and `LOLCODE Interpreter` terminal/GUI captures, plus extra `JustifUI` or `AGAP-CKD` screens if desired.
- **Additional Wall Photos & Scanned Notebook Drafts:** Extra UXLB/Los Baños prints or photographed notebook margins.
- **Rive CLI Props:** Generated `.riv` state-machine files built via Rive CLI + RML to replace SVG/GSAP defaults.
