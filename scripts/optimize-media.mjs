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
