import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(new URL("../../package.json", import.meta.url));
const { chromium } = require("playwright");

const ROOT = path.resolve(new URL("../..", import.meta.url).pathname);
const OUT_FILE = path.join(ROOT, "public", "og-card-2026.jpg");

function toDataUri(relPath, mime) {
  const buf = fs.readFileSync(path.join(ROOT, relPath));
  return `data:${mime};base64,${buf.toString("base64")}`;
}

const wordmarkUri = toDataUri("public/brand/bryant-pena-warm.svg", "image/svg+xml");
const portraitUri = toDataUri("public/images/bry-portrait.jpg", "image/jpeg");

const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Inter", sans-serif;
    background-color: #F3EFE8;
    background-image:
      radial-gradient(ellipse 72% 58% at 16% 18%, rgba(255, 250, 240, 0.92) 0%, transparent 66%),
      radial-gradient(ellipse 64% 55% at 88% 82%, rgba(217, 136, 82, 0.14) 0%, transparent 62%);
    color: #171614;
    position: relative;
    display: flex;
    align-items: center;
    padding: 58px 72px;
  }
  .grain {
    position: absolute;
    inset: 0;
    opacity: 0.04;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  .left {
    position: relative;
    z-index: 2;
    width: 660px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }
  .wordmark {
    height: 162px;
    width: auto;
  }
  .headline {
    margin-top: 26px;
    font-size: 31px;
    font-weight: 500;
    letter-spacing: -0.025em;
    line-height: 1.24;
    color: #171614;
  }
  .proof {
    margin-top: 14px;
    font-size: 16px;
    font-weight: 500;
    letter-spacing: 0.005em;
    color: #5E5A54;
  }
  .url-pill {
    margin-top: 32px;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 10px 20px;
    border-radius: 8px;
    background: #C26D3A;
    color: #FAF8F4;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.12em;
    box-shadow: 0 8px 22px -6px rgba(194, 109, 58, 0.45);
  }
  .right {
    position: relative;
    z-index: 2;
    margin-left: auto;
    width: 340px;
    height: 450px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .photo-card {
    width: 300px;
    height: 392px;
    background: #FAF8F4;
    border: 1px solid rgba(23, 22, 20, 0.14);
    padding: 14px 14px 44px 14px;
    transform: rotate(1.6deg);
    box-shadow: 0 24px 48px -12px rgba(32, 26, 18, 0.22);
    border-radius: 3px;
  }
  .photo-card img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 56% 28%;
    border-radius: 2px;
  }
  .photo-cap {
    margin-top: 10px;
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #5E5A54;
    text-align: center;
  }
</style>
</head>
<body>
  <div class="grain"></div>
  <div class="left">
    <img class="wordmark" src="${wordmarkUri}" alt="Bryant Peña" />
    <p class="headline">Software, interfaces, and human-centered AI — built with a heart.</p>
    <p class="proof">UP Los Baños · Kubo Community · Ten X Dev · DOST-SEI Scholar</p>
    <div class="url-pill">BRYPENA.COM</div>
  </div>
  <div class="right">
    <div class="photo-card">
      <img src="${portraitUri}" alt="Bryant Peña" />
      <p class="photo-cap">Los Baños, PH</p>
    </div>
  </div>
</body>
</html>`;

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: OUT_FILE, type: "jpeg", quality: 86 });
await browser.close();
console.log("Generated 1200x630 social preview at", OUT_FILE);
