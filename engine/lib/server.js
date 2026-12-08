// A tiny static server for the built web app (dist/app), on 127.0.0.1 only.
// `inject` adds a script to index.html, used by `open` to hand over a file.
import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

export const APP_DIR = fileURLToPath(new URL("../dist/app", import.meta.url));

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
};

export function serveApp({ inject = "", port = 0 } = {}) {
  try {
    statSync(join(APP_DIR, "index.html"));
  } catch {
    throw new Error("The web app isn't built into this package (dist/app). From the repo, run: npm run build:engine");
  }
  let allowedHosts = new Set();
  const server = createServer((req, res) => {
    // A bad request must never take the server down.
    handle(req, res).catch(() => {
      if (!res.headersSent) res.writeHead(400);
      res.end();
    });
  });
  async function handle(req, res) {
    // Only answer requests addressed to this machine by its own name. A web page
    // that rebinds its domain to 127.0.0.1 would arrive with another Host header
    // and could otherwise read the resume `open` hands over.
    if (!allowedHosts.has(String(req.headers.host).toLowerCase())) {
      res.writeHead(421).end();
      return;
    }
    const url = new URL(req.url, "http://localhost");
    // Resolve inside APP_DIR only: no "..", no absolute paths.
    let file = normalize(join(APP_DIR, decodeURIComponent(url.pathname)));
    if (file.includes("\0")) {
      res.writeHead(400).end();
      return;
    }
    if (file !== APP_DIR && !file.startsWith(APP_DIR + sep)) {
      res.writeHead(403).end();
      return;
    }
    if (statSync(file, { throwIfNoEntry: false })?.isDirectory()) file = join(file, "index.html");
    if (!statSync(file, { throwIfNoEntry: false })?.isFile()) {
      res.writeHead(404).end();
      return;
    }
    const type = TYPES[extname(file)] || "application/octet-stream";
    res.setHeader("x-content-type-options", "nosniff");
    if (inject && file === join(APP_DIR, "index.html")) {
      const html = (await readFile(file, "utf8")).replace("<head>", `<head>${inject}`);
      res.writeHead(200, { "content-type": type, "cache-control": "no-store" }).end(html);
      return;
    }
    res.writeHead(200, { "content-type": type });
    createReadStream(file).pipe(res);
  }
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => {
      const { port: actual } = server.address();
      allowedHosts = new Set([`127.0.0.1:${actual}`, `localhost:${actual}`]);
      resolve({ url: `http://127.0.0.1:${actual}/`, close: () => new Promise((done) => server.close(done)) });
    });
  });
}
