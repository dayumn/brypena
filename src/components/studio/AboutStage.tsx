"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useStudioAudio } from "./AudioProvider";
import { useStudioTheme } from "./StudioThemeProvider";
import { ConcretePoetryBg } from "./desktop/ConcretePoetryBg";
import { AnalogClockWidget, WeatherWidget } from "./desktop/DesktopWidgets";
import {
  ItemQuickLookWindow,
  MailComposeWindow,
  ResumePreviewWindow,
} from "./desktop/DesktopWindows";
import { FolderCluster, MobileFolderRow } from "./desktop/FolderCluster";
import type { ActiveDesktopApp, ClusterFileItem, ClusterId, ClusterSpec } from "./desktop/types";
import { publicResume } from "@/data/resume";

const CLUSTERS: ClusterSpec[] = [
  {
    id: "professional",
    label: "Professional",
    accent: "#C26D3A",
    items: [
      {
        id: "kubo",
        clusterId: "professional",
        title: "Kubo Community ↗",
        subtitle: "Co-Founder & Product Lead",
        role: "Student Housing Platform · Co-Founder & Product Lead",
        period: "Sept 2025 – Present",
        summary:
          "Scaled an organic student-housing marketplace to 1,943+ users and 2,844+ telemetry sessions with a 97.2% engagement depth while cutting discovery latency by 80%.",
        highlights: [
          "Directed 3-wave mixed-methods usability testing (75.5 SUS, 9.3/10 LTR).",
          "Authored an accepted ICHEC 2026 Short Paper selected in the top 13.5% of 126 submissions.",
        ],
        href: "https://kubo.community/",
        hrefLabel: "Visit Kubo",
        src: "/images/logo-kubo.jpg",
        alt: "Kubo Community logo sticker",
        visual: "badge",
        badgeBg: "#FFFFFF",
        offset: { x: -94, y: -112, rotate: -7 },
      },
      {
        id: "tenxdev",
        clusterId: "professional",
        title: "Ten X Dev ↗",
        subtitle: "Software Engineer Intern",
        role: "AI Software Engineering & Product Design Intern",
        period: "May 2026 – Present",
        summary:
          "Translated Figma prototypes into WCAG AA React and Flutter interfaces, Human-in-the-Loop AI review workflows, citation-guarded eval harnesses, and WebSocket pipelines.",
        highlights: [
          "Engineered reusable design systems alongside conversion-focused UX audits.",
          "Built automated citation-guarded AI evaluation harnesses and WebSocket telemetry.",
        ],
        href: "https://www.linkedin.com/company/tenxdev/",
        hrefLabel: "Visit Ten X Dev",
        src: "/images/stickers/txd.jpg",
        alt: "Ten X Dev logo sticker",
        visual: "badge",
        badgeBg: "#121212",
        offset: { x: 4, y: -148, rotate: -1 },
      },
      {
        id: "qe360",
        clusterId: "professional",
        title: "QE 360 ↗",
        subtitle: "Past Intern",
        role: "Software Developer Intern (Flutter)",
        period: "Oct – Nov 2025",
        summary:
          "Accelerated a commercial Flutter beta launch by shipping 5+ user-facing features, fixing 15+ defects, and authoring automated smoke/regression suites.",
        highlights: [
          "Caught 5+ critical bugs and 10+ UX defects prior to commercial beta rollout.",
        ],
        href: "https://www.linkedin.com/company/qe360/",
        hrefLabel: "Visit QE 360",
        src: "/images/stickers/qe360.jpg",
        alt: "QE 360 logo sticker",
        visual: "badge",
        badgeBg: "#FFFFFF",
        offset: { x: 98, y: -108, rotate: 7 },
      },
    ],
  },
  {
    id: "communities",
    label: "Communities",
    accent: "#3B5B9A",
    items: [
      {
        id: "uxlb",
        clusterId: "communities",
        title: "UXLB ↗",
        subtitle: "Founder | Internals Committee",
        role: "Co-Founder & Internal Affairs Committee",
        period: "Sept 2026 – Present",
        summary:
          "Co-founded the first User Experience organization in the UP System, scaling a human-centered 4-week onboarding pipeline for 35 applicants across 34 core members.",
        highlights: [
          "Established founding internal governance, peer mentorship, and design critique rituals in UPLB.",
        ],
        href: "https://www.facebook.com/UXLosBanos",
        hrefLabel: "Visit UXLB",
        src: "/images/stickers/uxlb.jpg",
        alt: "UXLB logo sticker",
        visual: "badge",
        badgeBg: "#0D1048",
        offset: { x: -66, y: -116, rotate: -5 },
      },
      {
        id: "yses",
        clusterId: "communities",
        title: "YSES ↗",
        subtitle: "Human Resource Head | prev. Programs Head",
        role: "Head of Human Resources (Prev. Programs Head)",
        period: "Jan 2025 – Present",
        summary:
          "Steer acquisition, training, and member welfare for 65+ trainees, 50+ mentees, 100+ active residents, and 500+ alumni; previously directed the 300+ participant HackFest & Job Fair.",
        highlights: [
          "Led flagship campus engineering programs and structured organization-wide HR welfare systems.",
        ],
        href: "https://yses.org/",
        hrefLabel: "Visit YSES",
        src: "/images/stickers/yses.png",
        alt: "Young Software Engineers' Society sticker",
        visual: "diecut",
        offset: { x: 68, y: -134, rotate: 6 },
      },
    ],
  },
  {
    id: "education",
    label: "Education",
    accent: "#4E6E58",
    items: [
      {
        id: "uplb",
        clusterId: "education",
        title: "UP Los Baños",
        subtitle: "BS Computer Science · 2023–2027",
        role: "College of Arts and Sciences · UPLB",
        period: "2023 – Expected 2027",
        summary:
          "Computer Science undergraduate researching Human-Computer Interaction, accessible educational tooling, and human-centered AI verification.",
        highlights: [
          "Consistent President's & Dean's Honor Lister · DOST-SEI S&T Undergraduate Scholar.",
          "Authored an accepted ICHEC 2026 Short Paper (13.5% acceptance rate out of 126 submissions).",
        ],
        src: "/images/stickers/uplb.png",
        alt: "UP Los Baños seal sticker",
        visual: "diecut",
        offset: { x: -64, y: -116, rotate: -6 },
      },
      {
        id: "dlsl",
        clusterId: "education",
        title: "De La Salle Lipa",
        subtitle: "High School & SHS · 2017–2023",
        role: "STEM Strand · With Highest Honors",
        period: "2017 – 2023",
        summary:
          "Completed Junior & Senior High School under the STEM track in Lipa City as a consistent academic scholar graduating With Highest Honors.",
        highlights: [
          "Graduated With Highest Honors under the Science, Technology, Engineering, and Mathematics (STEM) track.",
          "Consistent academic scholar throughout Junior & Senior High School (2017–2023).",
        ],
        src: "/images/stickers/dlsl.png",
        alt: "De La Salle Lipa official crest sticker",
        visual: "diecut",
        offset: { x: 68, y: -116, rotate: 6 },
      },
    ],
  },
  {
    id: "honors",
    label: "Honors & Awards",
    accent: "#B8862D",
    items: [
      {
        id: "dost",
        clusterId: "honors",
        title: "DOST-SEI",
        subtitle: "S&T Scholar",
        role: "National Merit Science & Technology Scholarship",
        period: "2023 – 2027",
        summary:
          "Recipient of the Philippine Department of Science and Technology (DOST-SEI) Undergraduate S&T Merit Scholarship supporting BS Computer Science studies.",
        highlights: [
          "Maintains strict academic standing across all Computer Science & Mathematics coursework.",
          "Focuses scholarship research on Human-Computer Interaction and practical community software.",
        ],
        src: "/images/stickers/dost.png",
        alt: "DOST-SEI seal sticker",
        visual: "diecut",
        offset: { x: -94, y: -108, rotate: -7 },
      },
      {
        id: "honors-list",
        clusterId: "honors",
        title: "Honor Lister",
        subtitle: "Dean's & President's List",
        role: "UPLB CAS · ICHEC 2026 Short Paper Author",
        period: "2023 – Present",
        summary:
          "Consistent UP Los Baños President's and Dean's Honor Lister alongside national and international research milestones.",
        highlights: [
          "Consistent President's & Dean's Honor Lister across BS Computer Science semesters at UPLB.",
          "Accepted Short Paper Author at ICHEC 2026 (13.5% of 126 submissions) for Kubo Community UX research.",
          "Certified at UX+ Conference 2025 · Best Game 2025 awardee for PassengerRush.",
        ],
        src: "/images/stickers/star.svg",
        alt: "Honor Lister star icon",
        visual: "diecut",
        offset: { x: 2, y: -144, rotate: 1 },
      },
      {
        id: "ux-univ-2025",
        clusterId: "honors",
        title: "UX Univ '25",
        subtitle: "Top 5 National Finalist",
        role: "UX University 2025: Shifting Tides · 40+ Teams",
        period: "2025",
        summary:
          "Placed Top 5 nationally out of 40+ university teams across the Philippines at UX University 2025: Shifting Tides, backed by end-to-end user research and interactive prototyping.",
        highlights: [
          "Selected Top 5 National Finalist among 40+ competing Philippine collegiate product design teams.",
          "Complemented by UX+ Conference 2025 Certification and Best Game 2025 recognition for PassengerRush.",
        ],
        src: "/images/ux-conference-badge.webp",
        alt: "UX University 2025 Top 5 Finalist badge",
        visual: "badge",
        badgeBg: "#F7F3EA",
        offset: { x: 98, y: -120, rotate: 7 },
      },
    ],
  },
];

const DAISY_ANGLES = Array.from({ length: 10 }, (_, i) => i * 36);

function SoftBloomDaisy({
  x,
  y,
  scale = 1,
  rotate = 0,
}: {
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
}) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      {DAISY_ANGLES.map((deg) => (
        <ellipse
          key={deg}
          cx="0"
          cy="-12.5"
          rx="3.9"
          ry="9.2"
          fill="#FAF8F4"
          fillOpacity="0.92"
          stroke="rgba(42,36,28,0.08)"
          strokeWidth="0.6"
          transform={`rotate(${deg})`}
        />
      ))}
      <circle cx="0" cy="0" r="5.2" fill="#EBB434" />
      <circle cx="-1" cy="-1.2" r="1.8" fill="#F8D96B" />
    </g>
  );
}

/**
 * Chipped soft-focus white daisies & slender sage greenery accents layered lightly
 * beside the original diagonal sunflower composition for gentle fullness without clutter.
 */
function DaisyAccentSprigs({ isDark }: { isDark: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-[1] overflow-hidden select-none blur-[0.8px] transition-opacity duration-700 ${
        isDark ? "opacity-[0.22]" : "opacity-[0.68]"
      }`}
    >
      <svg viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        {/* Lower-left companion daisies tucked beside the lower-left sunflower */}
        <g className="concrete-sway-a">
          <path
            d="M 88 808 C 122 728, 174 662, 244 612"
            fill="none"
            stroke="#6C856B"
            strokeWidth="2.6"
            strokeOpacity="0.55"
            strokeLinecap="round"
          />
          <path d="M 152 710 C 166 688, 192 686, 198 708 C 180 718, 162 718, 152 710 Z" fill="#7D967B" fillOpacity="0.48" />
          <path d="M 206 646 C 218 624, 244 622, 248 642 C 232 652, 214 652, 206 646 Z" fill="#7D967B" fillOpacity="0.45" />
          <SoftBloomDaisy x={246} y={610} scale={1.15} rotate={-12} />
          <SoftBloomDaisy x={182} y={672} scale={0.82} rotate={18} />
          <SoftBloomDaisy x={118} y={554} scale={0.76} rotate={-8} />
        </g>

        {/* Upper-left quiet corner sprig */}
        <g className="concrete-sway-b">
          <path
            d="M 46 36 C 84 64, 128 96, 158 134"
            fill="none"
            stroke="#6C856B"
            strokeWidth="2.1"
            strokeOpacity="0.45"
            strokeLinecap="round"
          />
          <path d="M 96 76 C 110 56, 134 58, 136 78 C 120 86, 104 84, 96 76 Z" fill="#7D967B" fillOpacity="0.42" />
          <SoftBloomDaisy x={158} y={134} scale={0.88} rotate={14} />
          <SoftBloomDaisy x={96} y={96} scale={0.64} rotate={-16} />
        </g>

        {/* Upper-right companion daisies orbiting near top-right sunflowers */}
        <g className="concrete-sway-b">
          <path
            d="M 1188 34 C 1138 78, 1084 114, 1036 132"
            fill="none"
            stroke="#6C856B"
            strokeWidth="2.2"
            strokeOpacity="0.48"
            strokeLinecap="round"
          />
          <SoftBloomDaisy x={1036} y={132} scale={0.96} rotate={-14} />
          <SoftBloomDaisy x={1110} y={84} scale={0.74} rotate={22} />
        </g>

        {/* Lower-right corner blossom sprig balancing the bottom-right diagonal */}
        <g className="concrete-sway-a">
          <path
            d="M 1390 798 C 1342 742, 1286 686, 1218 654"
            fill="none"
            stroke="#6C856B"
            strokeWidth="2.4"
            strokeOpacity="0.5"
            strokeLinecap="round"
          />
          <path d="M 1312 714 C 1296 692, 1270 694, 1268 714 C 1286 724, 1302 722, 1312 714 Z" fill="#7D967B" fillOpacity="0.45" />
          <SoftBloomDaisy x={1216} y={654} scale={1.06} rotate={10} />
          <SoftBloomDaisy x={1294} y={718} scale={0.78} rotate={-20} />
          <SoftBloomDaisy x={1354} y={632} scale={0.72} rotate={8} />
        </g>
      </svg>
    </div>
  );
}

function EmbeddedProfileIcons({
  activeApp,
  isDark,
  onOpenApp,
  onFoley,
  compact = false,
}: {
  activeApp: ActiveDesktopApp;
  isDark: boolean;
  onOpenApp: (app: Exclude<ActiveDesktopApp, null>) => void;
  onFoley: () => void;
  compact?: boolean;
}) {
  const iconDim = compact ? 22 : 26;
  const labelColor = isDark
    ? "text-[#DDD5C7] group-hover:text-[#FAF6EE]"
    : "text-[#38342F] group-hover:text-[#171614]";
  const hoverItem = isDark ? "hover:bg-white/[0.10]" : "hover:bg-black/[0.05]";

  return (
    <div
      aria-label="Profile quick actions"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className={`liquid-glass-tray grid grid-cols-4 gap-1.5 rounded-[14px] ${
        compact ? "mt-2.5 px-2 py-1.5" : "mt-3 px-2.5 py-2"
      }`}
    >
      <button
        type="button"
        data-desktop-app="resume"
        aria-pressed={activeApp === "resume"}
        onClick={() => {
          onFoley();
          onOpenApp("resume");
        }}
        className={`group flex cursor-pointer flex-col items-center gap-1 rounded-[10px] py-1 transition-colors ${hoverItem} focus-visible:outline-none`}
      >
        <Image
          src="/images/icons/pdf.svg"
          alt=""
          width={iconDim}
          height={iconDim}
          unoptimized
          draggable={false}
          className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105"
        />
        <span className={`font-mono-archival text-[11px] font-medium ${labelColor}`}>
          Resume
        </span>
      </button>

      <button
        type="button"
        data-desktop-app="mail"
        aria-pressed={activeApp === "mail"}
        onClick={() => {
          onFoley();
          onOpenApp("mail");
        }}
        className={`group flex cursor-pointer flex-col items-center gap-1 rounded-[10px] py-1 transition-colors ${hoverItem} focus-visible:outline-none`}
      >
        <Image
          src="/images/icons/mail.svg"
          alt=""
          width={iconDim}
          height={iconDim}
          unoptimized
          draggable={false}
          className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105"
        />
        <span className={`font-mono-archival text-[11px] font-medium ${labelColor}`}>
          Mail
        </span>
      </button>

      <a
        href="https://www.linkedin.com/in/bryant-pena"
        target="_blank"
        rel="noreferrer"
        data-desktop-app="linkedin"
        draggable={false}
        className={`group flex cursor-pointer flex-col items-center gap-1 rounded-[10px] py-1 transition-colors ${hoverItem} focus-visible:outline-none`}
      >
        <Image
          src="/images/icons/linkedin.svg"
          alt=""
          width={iconDim}
          height={iconDim}
          unoptimized
          draggable={false}
          className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105"
        />
        <span className={`font-mono-archival text-[11px] font-medium ${labelColor}`}>
          LinkedIn
        </span>
      </a>

      <a
        href="https://github.com/dayumn"
        target="_blank"
        rel="noreferrer"
        data-desktop-app="github"
        draggable={false}
        className={`group flex cursor-pointer flex-col items-center gap-1 rounded-[10px] py-1 transition-colors ${hoverItem} focus-visible:outline-none`}
      >
        <Image
          src="/images/icons/github.svg"
          alt=""
          width={iconDim}
          height={iconDim}
          unoptimized
          draggable={false}
          className={`transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 ${
            isDark ? "" : "brightness-0 opacity-85"
          }`}
        />
        <span className={`font-mono-archival text-[11px] font-medium ${labelColor}`}>
          GitHub
        </span>
      </a>
    </div>
  );
}

/**
 * First-land poetic macOS Desktop OS stage:
 * - Preserves original diagonal golden sunflowers + chips in subtle white daisies
 * - Slowly swaying SVG concrete-poetry stems set with Bryant's real verses
 * - Apple Liquid Glass draggable widgets in both light & dark modes (Clock, Weather, Profile + icons)
 * - Desktop: 4 borderless draggable folders + stickers; Mobile: 4 inline per-row popped-out folders clickable to collapse
 */
export function AboutStage({
  revealed = true,
  onScrollToWork: _onScrollToWork,
  onEnterBeyond: _onEnterBeyond,
}: {
  revealed?: boolean;
  onScrollToWork?: () => void;
  onEnterBeyond?: () => void;
}) {
  void _onScrollToWork;
  void _onEnterBeyond;

  const { theme } = useStudioTheme();
  const { playFoley } = useStudioAudio();
  const isDark = theme === "darkroom";

  const [openClusters, setOpenClusters] = useState<Record<ClusterId, boolean>>({
    education: true,
    honors: true,
    professional: true,
    communities: true,
  });
  const [zOrder, setZOrder] = useState<Record<string, number>>({});
  const topZRef = useRef(26);
  const [selectedItem, setSelectedItem] = useState<ClusterFileItem | null>(null);
  const [activeApp, setActiveApp] = useState<ActiveDesktopApp>(null);
  const [emailCopied, setEmailCopied] = useState(false);

  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const bringToFront = useCallback((id: string) => {
    topZRef.current += 1;
    const nextZ = topZRef.current;
    setZOrder((prev) => ({ ...prev, [id]: nextZ }));
  }, []);

  // Capture Escape so Quick Look / Preview / Mail close before global Studio Esc
  useEffect(() => {
    if (!selectedItem && !activeApp) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      e.preventDefault();
      if (selectedItem) {
        setSelectedItem(null);
      } else if (activeApp) {
        setActiveApp(null);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [activeApp, selectedItem]);

  const handleToggleCluster = useCallback((id: ClusterId) => {
    setOpenClusters((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleOpenApp = useCallback((app: Exclude<ActiveDesktopApp, null>) => {
    setSelectedItem(null);
    setActiveApp(app);
  }, []);

  const handleCopyEmail = useCallback(() => {
    playFoley("paper");
    setEmailCopied(true);
    void navigator.clipboard?.writeText(publicResume.email).catch(() => undefined);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      setEmailCopied(false);
    }, 2000);
  }, [playFoley]);

  const handleScrollToContact = useCallback(() => {
    setActiveApp(null);
    const contactEl = document.getElementById("contact-stage");
    contactEl?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const profileNameColor = isDark ? "text-[#FAF6EE]" : "text-[#171614]";
  const profileSubColor = isDark ? "text-[#DDD5C7]" : "text-[#4A4640]";

  return (
    <section
      data-testid="about-desktop-os"
      aria-label="About Bryant Peña"
      className="relative min-h-dvh w-full overflow-clip bg-transparent lg:h-dvh"
    >
      {/* Layer 1: Original Diagonal Sunflowers + Chipped Soft Daisies */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        style={{
          maskImage: "linear-gradient(to bottom, black 0%, black 66%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 66%, transparent 100%)",
        }}
      >
        <Image
          src="/images/sunflower-bloom-bg.webp?v=2"
          alt=""
          fill
          unoptimized
          priority
          sizes="100vw"
          className={`sunflower-drift object-cover object-[84%_16%] lg:object-center blur-[1px] sm:blur-[1.5px] transition-opacity duration-700 ${
            isDark
              ? "opacity-[0.34] brightness-[0.78] saturate-[1.18] mix-blend-screen"
              : "opacity-[0.58] saturate-[1.06]"
          }`}
        />

        <div
          className="absolute inset-0"
          style={{
            background: isDark
              ? "radial-gradient(ellipse 68% 58% at 50% 48%, rgba(17,16,15,0.45) 0%, rgba(17,16,15,0.78) 100%)"
              : "radial-gradient(ellipse 64% 56% at 50% 48%, rgba(243,239,232,0.52) 0%, rgba(243,239,232,0.12) 100%)",
          }}
        />
      </div>

      {/* Layer 1b: Subtle Floating Daisy & Sage Filler Sprigs */}
      <DaisyAccentSprigs isDark={isDark} />

      {/* Layer 2: Slowly Swaying Botanical Concrete Poetry Backdrop */}
      <ConcretePoetryBg isDark={isDark} />

      {/* DESKTOP OS CANVAS (lg+): Liquid Glass Draggable Widgets & Folders */}
      <div className="relative z-10 hidden h-full w-full lg:block">
        <FolderCluster
          cluster={CLUSTERS[2]}
          isOpen={openClusters.education}
          entered={revealed}
          entranceDelay={0.04}
          zIndex={zOrder.education ?? 18}
          onBringToFront={() => bringToFront("education")}
          onToggle={handleToggleCluster}
          onSelectItem={setSelectedItem}
          onFoley={(k) => playFoley(k)}
          className="absolute left-[12.5%] top-[34%] -translate-x-1/2 -translate-y-1/2 origin-center scale-[0.94] xl:scale-100"
        />

        <FolderCluster
          cluster={CLUSTERS[3]}
          isOpen={openClusters.honors}
          entered={revealed}
          entranceDelay={0.11}
          zIndex={zOrder.honors ?? 19}
          onBringToFront={() => bringToFront("honors")}
          onToggle={handleToggleCluster}
          onSelectItem={setSelectedItem}
          onFoley={(k) => playFoley(k)}
          className="absolute left-[87%] top-[34%] -translate-x-1/2 -translate-y-1/2 origin-center scale-[0.94] xl:scale-100"
        />

        <FolderCluster
          cluster={CLUSTERS[0]}
          isOpen={openClusters.professional}
          entered={revealed}
          entranceDelay={0.18}
          zIndex={zOrder.professional ?? 20}
          onBringToFront={() => bringToFront("professional")}
          onToggle={handleToggleCluster}
          onSelectItem={setSelectedItem}
          onFoley={(k) => playFoley(k)}
          className="absolute left-[13.5%] top-[81.5%] -translate-x-1/2 -translate-y-1/2 origin-center scale-[0.94] xl:scale-100"
        />

        <FolderCluster
          cluster={CLUSTERS[1]}
          isOpen={openClusters.communities}
          entered={revealed}
          entranceDelay={0.25}
          zIndex={zOrder.communities ?? 21}
          onBringToFront={() => bringToFront("communities")}
          onToggle={handleToggleCluster}
          onSelectItem={setSelectedItem}
          onFoley={(k) => playFoley(k)}
          className="absolute left-[87%] top-[81.5%] -translate-x-1/2 -translate-y-1/2 origin-center scale-[0.94] xl:scale-100"
        />

        {/* Centerpiece Liquid Glass Widget Stack */}
        <div
          data-testid="desktop-widget-stack"
          className="pointer-events-none absolute left-1/2 top-[50%] z-20 flex w-[min(90vw,408px)] -translate-x-1/2 -translate-y-1/2 flex-col gap-3"
        >
          <div className="flex items-center gap-3">
            <motion.div
              drag
              dragMomentum={false}
              dragElastic={0.05}
              whileDrag={{ scale: 1.04 }}
              onPointerDown={() => bringToFront("clock")}
              style={{ zIndex: zOrder.clock ?? 22 }}
              className="pointer-events-auto cursor-grab select-none active:cursor-grabbing"
            >
              <AnalogClockWidget isDark={isDark} />
            </motion.div>

            <motion.div
              drag
              dragMomentum={false}
              dragElastic={0.05}
              whileDrag={{ scale: 1.03 }}
              onPointerDown={() => bringToFront("weather")}
              style={{ zIndex: zOrder.weather ?? 23 }}
              className="pointer-events-auto min-w-0 flex-1 cursor-grab select-none active:cursor-grabbing"
            >
              <WeatherWidget isDark={isDark} />
            </motion.div>
          </div>

          <motion.div
            drag
            dragMomentum={false}
            dragElastic={0.05}
            whileDrag={{ scale: 1.02 }}
            onPointerDown={() => bringToFront("profile")}
            style={{ zIndex: zOrder.profile ?? 24 }}
            data-testid="profile-widget"
            className="liquid-glass-widget pointer-events-auto cursor-grab select-none rounded-[22px] px-4.5 py-4 active:cursor-grabbing"
          >
            <div className="flex items-center gap-3.5">
              <div className="pointer-events-none relative h-[86px] w-[72px] shrink-0 overflow-hidden rounded-[14px] bg-[#26221F] shadow-sm">
                <Image
                  src="/images/bry-portrait.jpg"
                  alt="Portrait of Bryant Peña"
                  fill
                  unoptimized
                  draggable={false}
                  sizes="72px"
                  className="object-cover object-top"
                />
              </div>

              <div className="min-w-0 flex-1">
                {/* WORDMARK_SLOT */}
                <h1 className={`text-[24px] font-light leading-[1.08] tracking-[-0.03em] ${profileNameColor}`}>
                  Bryant Peña
                </h1>
                <p className={`mt-1.5 text-[12.5px] leading-[1.42] ${profileSubColor}`}>
                  Design is a mindset — across interfaces, software engineering, and AI.
                </p>
              </div>
            </div>

            <EmbeddedProfileIcons
              isDark={isDark}
              activeApp={activeApp}
              onOpenApp={handleOpenApp}
              onFoley={() => playFoley("paper")}
            />
          </motion.div>
        </div>

        {/* Quiet desktop footer: the studio philosophy lives inside the OS, not on the first screen */}
        <div className="pointer-events-none absolute bottom-6 left-1/2 z-10 w-full -translate-x-1/2 px-6 text-center">
          <p
            className={`font-mono-archival text-[11px] uppercase leading-relaxed tracking-[0.2em] ${
              isDark ? "text-[#F2ECE2]/48" : "text-[#171614]/44"
            }`}
          >
            Good design solves problems.
            <br className="sm:hidden" /> Great design moves hearts.
          </p>
        </div>
      </div>

      {/* MOBILE / TABLET FIRST-LAND CANVAS (< lg): Liquid Glass Widgets + 4 Inline Popped-Out Folder Rows */}
      <div className="relative z-10 flex min-h-dvh w-full flex-col items-center justify-start gap-2.5 px-3.5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-[calc(54px+env(safe-area-inset-top))] lg:hidden">
        <div className="flex w-full max-w-[366px] flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <AnalogClockWidget compact isDark={isDark} />
            <WeatherWidget compact isDark={isDark} />
          </div>

          <div className="liquid-glass-widget rounded-[20px] px-3.5 py-3">
            <div className="flex items-center gap-3">
              <div className="relative h-[64px] w-[54px] shrink-0 overflow-hidden rounded-[12px] bg-[#26221F]">
                <Image
                  src="/images/bry-portrait.jpg"
                  alt="Portrait of Bryant Peña"
                  fill
                  unoptimized
                  sizes="54px"
                  className="object-cover object-top"
                />
              </div>

              <div className="min-w-0 flex-1">
                {/* WORDMARK_SLOT */}
                <h1 className={`text-[20px] font-light leading-[1.1] tracking-[-0.03em] ${profileNameColor}`}>
                  Bryant Peña
                </h1>
                <p className={`mt-1 text-[12px] leading-[1.35] ${profileSubColor}`}>
                  Design is a mindset — across interfaces, software engineering, and AI.
                </p>
              </div>
            </div>

            <EmbeddedProfileIcons
              compact
              isDark={isDark}
              activeApp={activeApp}
              onOpenApp={handleOpenApp}
              onFoley={() => playFoley("paper")}
            />
          </div>
        </div>

        {/* Inline Per-Row Folders with Popped-Out Contents (Click folder to collapse/expand, no modal!) */}
        <div
          data-testid="mobile-inline-folders"
          className="mt-auto flex w-full max-w-[366px] flex-col gap-1 pb-1"
        >
          {CLUSTERS.map((cluster) => (
            <MobileFolderRow
              key={cluster.id}
              cluster={cluster}
              isOpen={openClusters[cluster.id]}
              onToggle={handleToggleCluster}
              onSelectItem={setSelectedItem}
              onFoley={(k) => playFoley(k)}
            />
          ))}
        </div>
      </div>

      {/* macOS Quick Look / Resume Preview / Mail Sheet Windows */}
      {selectedItem && (
        <ItemQuickLookWindow
          item={selectedItem}
          items={CLUSTERS.flatMap((c) => c.items)}
          onSelectItem={setSelectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}
      {activeApp === "resume" && (
        <ResumePreviewWindow
          onClose={() => setActiveApp(null)}
          onDownload={() => playFoley("paper")}
        />
      )}
      {activeApp === "mail" && (
        <MailComposeWindow
          copied={emailCopied}
          onCopyEmail={handleCopyEmail}
          onScrollToContact={handleScrollToContact}
          onClose={() => setActiveApp(null)}
        />
      )}
    </section>
  );
}
