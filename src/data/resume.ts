import type { ResumeData } from "./types";

export const publicResume: ResumeData = {
  name: "Justin Dayne Bryant Lunar Peña",
  headline: "Engineer, Designer & AI",
  location: "Los Baños & Lipa City, Philippines",
  email: "hello@brypena.com",
  links: [
    { label: "github.com/dayumn", href: "https://github.com/dayumn" },
    { label: "linkedin.com/in/bryant-pena", href: "https://www.linkedin.com/in/bryant-pena" },
    { label: "brypena.com", href: "https://brypena.com" },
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
      title: "Software Developer Intern (Flutter)",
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
