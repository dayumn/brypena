import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";

/**
 * Minimal static server for the exported `out/` build.
 * Used by Playwright so the e2e suite exercises the same files Cloudflare
 * Pages serves, without pulling in an extra dependency.
 */
const root = resolve(process.argv[2] || "out");
const port = Number(process.argv[3] || process.env.PORT || 3000);
const host = process.env.HOST || "127.0.0.1";

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
  ".fbx": "application/octet-stream",
  ".hdr": "application/octet-stream",
};

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0].split("#")[0]);
  const safe = normalize(clean).replace(/^(\.\.[/\\])+/, "");
  const base = join(root, safe);

  if (!base.startsWith(root)) return null;

  const candidates = [];
  if (clean.endsWith("/")) {
    candidates.push(join(base, "index.html"));
  } else {
    candidates.push(base);
    if (!extname(base)) {
      candidates.push(`${base}.html`, join(base, "index.html"));
    }
  }
  return candidates.find((file) => existsSync(file) && statSync(file).isFile()) ?? null;
}

createServer((req, res) => {
  const file = resolveFile(req.url || "/");
  if (!file) {
    const notFound = join(root, "404.html");
    res.writeHead(404, { "Content-Type": types[".html"] });
    if (existsSync(notFound)) createReadStream(notFound).pipe(res);
    else res.end("Not found");
    return;
  }

  const type = types[extname(file).toLowerCase()] || "application/octet-stream";
  const isImmutableChunk = file.includes("/_next/static/") || file.includes("\\_next\\static\\");
  const cache = isImmutableChunk ? "public, max-age=31536000, immutable" : "no-store";
  res.writeHead(200, { "Content-Type": type, "Cache-Control": cache });
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  createReadStream(file).pipe(res);
}).listen(port, host, () => {
  console.log(`Serving ${root} at http://${host}:${port}`);
});
