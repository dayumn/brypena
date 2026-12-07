import { execFileSync } from "node:child_process";
import { copyFileSync } from "node:fs";
import path from "node:path";

const resumesWorkspace = "/Users/bry/Documents/Career/Resumes";
const compiledPdf = path.join(resumesWorkspace, "dist", "Pena_Resume_Portfolio.pdf");
const targetPdf = path.resolve("public/bryant-pena-resume.pdf");
const targetPngPrefix = path.resolve("public/images/resume-sheet-render");

execFileSync("make", ["portfolio-resume"], {
  cwd: resumesWorkspace,
  stdio: "inherit",
});

copyFileSync(compiledPdf, targetPdf);

execFileSync("/opt/homebrew/bin/pdftoppm", ["-png", "-r", "240", "-singlefile", targetPdf, targetPngPrefix], {
  stdio: "inherit",
});

console.log(`Synced LaTeX SSOT PDF -> ${targetPdf} and ${targetPngPrefix}.png`);
