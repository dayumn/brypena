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
