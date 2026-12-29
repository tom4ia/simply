#!/usr/bin/env node
// Packs the Worker for the web installer: dist-web/worker/worker.js, and
// bundle.json with the manifest and the dashboard files. One file rather than
// loose ones, because a static host rewrites .html paths.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.argv[2] ?? resolve(here, "..", "dist-web", "worker"));
execFileSync(process.execPath, [resolve(here, "bundle-worker.mjs"), outDir], { stdio: "inherit" });

// Same table as worker_bundle.rs.
const MIME = {
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  mjs: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  json: "application/json",
  webmanifest: "application/json",
  png: "image/png",
  svg: "image/svg+xml",
  ico: "image/x-icon",
  txt: "text/plain; charset=utf-8",
  woff2: "font/woff2",
};

const assetsDir = join(outDir, "assets");
const assets = readdirSync(assetsDir, { recursive: true })
  .map((name) => join(assetsDir, name))
  .filter((file) => statSync(file).isFile())
  .sort()
  .map((file) => {
    const bytes = readFileSync(file);
    const base64 = bytes.toString("base64");
    const ext = extname(file).slice(1);
    return {
      path: `/${relative(assetsDir, file).split(sep).join("/")}`,
      // Cloudflare's asset hash (worker_bundle.rs, asset_hash).
      hash: createHash("sha256").update(base64 + ext).digest("hex").slice(0, 32),
      size: bytes.length,
      mime: MIME[ext] ?? "application/octet-stream",
      base64,
    };
  });
const manifest = JSON.parse(readFileSync(join(outDir, "manifest.json"), "utf8"));
writeFileSync(join(outDir, "bundle.json"), JSON.stringify({ manifest, assets }));
rmSync(assetsDir, { recursive: true });
rmSync(join(outDir, "manifest.json"));
console.log(`web worker bundle ready: ${assets.length} dashboard files`);
