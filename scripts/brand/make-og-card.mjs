import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(new URL("../../package.json", import.meta.url));
const { chromium } = require("playwright");

const ROOT = path.resolve(new URL("../..", import.meta.url).pathname);
const OUT_FILE = path.join(ROOT, "public", "og-card-2028.jpg");

function toDataUri(relPath, mime) {
  const buf = fs.readFileSync(path.join(ROOT, relPath));
  return `data:${mime};base64,${buf.toString("base64")}`;
}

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
    gap: 56px;
    padding: 64px 80px;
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
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }
  .wordmark {
    display: flex;
    flex-direction: column;
    font-size: 124px;
    font-weight: 600;
    line-height: 0.98;
    letter-spacing: -0.045em;
  }
  .wordmark .first { color: #C26D3A; }
  .wordmark .last { color: #171614; padding-left: 0.14em; }
  .headline {
    margin-top: 34px;
    max-width: 560px;
    font-size: 38px;
    font-weight: 500;
    letter-spacing: -0.028em;
    line-height: 1.26;
    color: #171614;
    text-wrap: balance;
  }
  .right {
    position: relative;
    z-index: 2;
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .portrait {
    width: 212px;
    height: 212px;
    border-radius: 999px;
    object-fit: cover;
    object-position: 56% 24%;
    border: 6px solid #FAF8F4;
    box-shadow:
      0 0 0 1px rgba(23, 22, 20, 0.14),
      0 22px 44px -14px rgba(32, 26, 18, 0.28);
  }
</style>
</head>
<body>
  <div class="grain"></div>
  <div class="left">
    <h1 class="wordmark"><span class="first">Bryant</span><span class="last">Peña</span></h1>
    <p class="headline">Software, interfaces, and human-centered AI.</p>
  </div>
  <div class="right">
    <img class="portrait" src="${portraitUri}" alt="Bryant Peña" />
  </div>
</body>
</html>`;

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: OUT_FILE, type: "jpeg", quality: 88 });
await browser.close();
console.log("Generated 1200x630 social preview at", OUT_FILE);
