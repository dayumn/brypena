import type { PersonalPinItem, WallCluster } from "./types";

export const communityClusters: WallCluster[] = [
  {
    id: "uxlb",
    org: "UXLB (UX Elbi)",
    role: "Co-Founder & Internal Affairs Committee · Sep 2026–Present",
    period: "Sep 2026 – Present",
    scaleMetric: "First UX organization in the UP System · 34 members · 35 inaugural applicants",
    humanLesson: "Built a 4-week, 3-phase human-centered onboarding pipeline so young designers have a room where critique feels safe enough to grow.",
    storyLine:
      "There wasn't a UX org in UP yet, so a few of us started one from scratch — squeezing into a cafe for our first orientation and talking design under the campus pillars past midnight.",
    photos: [
      {
        src: "/images/uxlb-immerse-bry.jpg",
        alt: "Bryant and Jose wearing UXLB nametags at Immerse 2026 membership orientation",
        exifStamp: "UXLB · IMMERSE 2026",
      },
      {
        src: "/images/uxlb-orientation-room.jpg",
        alt: "Packed cafe room during the inaugural UXLB membership orientation",
        exifStamp: "FIRST COHORT · SUJI CAFE",
      },
      {
        src: "/images/uxlb-group-pillars.jpg",
        alt: "Founding UXLB members gathered beneath the UPLB campus pillars at night",
        exifStamp: "UP SYSTEM · FIRST UX ORG",
      },
      {
        src: "/images/uxlb-facilitation.jpg",
        alt: "Facilitating an evening outdoor discussion with UXLB applicants and members",
        exifStamp: "LATE NIGHT CRITIQUE",
      },
    ],
  },
  {
    id: "yses",
    org: "Young Software Engineers' Society",
    role: "Head of Human Resources (May 2026–Present) & Former Programs Head",
    period: "Jan 2025 – Present",
    scaleMetric: "65+ trainees · 50+ mentees · 100+ residents · 500+ alumni · 300+ HackFest delegates",
    humanLesson: "Matching engineers to departments by socio-emotional fit—not just technical scores—keeps communities alive years after graduation.",
    storyLine:
      "Running HR at YSES changed how I see tech orgs. Past the hackathons and codebases, simply checking in on how people are actually doing is what keeps a room alive.",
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
    period: "Oct – Dec 2025",
    scaleMetric: "30-member team · 10,000+ children (ages 7–9) · ~90% sorting improvement",
    humanLesson: "Handed over story-driven curricula to the Modern Kubo Library and barangay partners so the kids kept teaching their parents long after we left.",
    storyLine:
      "Three months, thirty teammates, and ten thousand kids across Los Baños. Watching a seven-year-old excitedly teach their own parents what we built reminded me who this work is really for.",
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
    note: "Moments outside the studio.",
    rotationDeg: -2,
    slotStatus: "awaiting-photo",
  },
  {
    id: "cats-cooking-slot",
    kind: "photo",
    title: "Cats & Home Cooking",
    note: "Kitchen table & quiet company.",
    rotationDeg: 3,
    slotStatus: "awaiting-photo",
  },
];
