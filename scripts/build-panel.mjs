#!/usr/bin/env node
// Builds the dashboard to be hosted at https://heysimply.ai/panel/.
//
//   dist-panel/panel/…    public/, marked as hosted, with its icon font beside it
//   dist-panel/_headers   the headers Cloudflare applies to /panel/*
//
// Copy the contents of dist-panel/ into the root of the site. See "Hosted mode"
// in docs/dashboard-architecture.md. A Worker keeps serving public/ as it is.
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// The icon font the page otherwise loads from a CDN, pinned by content.
const ICONS = "https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@2.44.0/";
const ICON_FILES = {
  "tabler-icons.min.css": "91696fec6abd4366a59fe43a4d093601ab57a9e30c0fbc3239cdf69167d94207",
  "fonts/tabler-icons.woff2": "11283ee4de65b8b1a1a281387ac8c01f4373dc9708bcdd95fecd15048b26b840",
};

// The dashboard's buttons use onclick="…", so inline handlers must be allowed.
// Inline <script> elements are not, and neither is any script from elsewhere.
export const CSP = [
  "default-src 'none'",
  "script-src 'self' 'unsafe-inline'",
  "script-src-elem 'self'",
  "script-src-attr 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://*.workers.dev",
  "manifest-src 'self'",
  "worker-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join("; ");

export const HEADERS = `/panel/*
  Content-Security-Policy: ${CSP}
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
`;

async function downloadIcon(name) {
  const response = await fetch(ICONS + name);
  if (!response.ok) throw new Error(`${ICONS}${name} answered ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const hash = createHash("sha256").update(bytes).digest("hex");
  if (hash !== ICON_FILES[name]) throw new Error(`${name} is not the file this build expects (sha256 ${hash})`);
  return bytes;
}

/** Replaces text that must be there exactly once: a build that misses one would send passwords to the wrong place. */
function replaceOnce(text, from, to) {
  if (text.split(from).length !== 2) throw new Error(`public/index.html should have exactly one ${from}`);
  return text.replace(from, () => to);
}

export async function buildPanel(outDir, loadIcon = downloadIcon) {
  const panel = join(outDir, "panel");
  rmSync(outDir, { recursive: true, force: true });
  cpSync(join(ROOT, "public"), panel, { recursive: true });

  let html = readFileSync(join(panel, "index.html"), "utf8");
  html = replaceOnce(html, '<html lang="en">', '<html lang="en" data-hosted="true">');
  html = replaceOnce(html, `${ICONS}tabler-icons.min.css`, "icons/tabler-icons.min.css");
  writeFileSync(join(panel, "index.html"), html);

  mkdirSync(join(panel, "icons/fonts"), { recursive: true });
  for (const name of Object.keys(ICON_FILES)) writeFileSync(join(panel, "icons", name), await loadIcon(name));

  // For js/update-banner.js, which reads this line from GitHub when a Worker serves the page.
  const version = readFileSync(join(ROOT, "src/env.ts"), "utf8").match(/SB_VERSION\s*=\s*"\d+\.\d+\.\d+"/);
  if (!version) throw new Error("SB_VERSION not found in src/env.ts");
  writeFileSync(join(panel, "latest-version.txt"), `${version[0]}\n`);

  writeFileSync(join(outDir, "_headers"), HEADERS);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const outDir = join(ROOT, "dist-panel");
  await buildPanel(outDir);
  console.log(`Hosted dashboard built in ${outDir}`);
}
