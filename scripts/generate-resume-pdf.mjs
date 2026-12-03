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
