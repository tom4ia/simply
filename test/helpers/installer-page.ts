/**
 * The web installer in a real browser: its preview build (no network, nothing
 * installed) behind a local server. Built with the root's own esbuild, so it
 * needs no install inside installer/.
 *
 * `run` is source text, not a function: this project's tsconfig has no DOM types.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { homedir } from "node:os";
import { extname, join, resolve } from "node:path";
import { build } from "esbuild";
import puppeteer, { type Browser, type Page } from "puppeteer-core";

const INSTALLER = resolve(import.meta.dirname, "../../installer");
const PUBLIC = join(INSTALLER, "web/public");
const TYPES: Record<string, string> = {
  ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".svg": "image/svg+xml", ".woff2": "font/woff2",
};

export const VIEWPORTS = {
  desktop: { width: 1280, height: 900 },
  phone: { width: 390, height: 844, isMobile: true, hasTouch: true },
};

/** Chrome where CI and most computers have it, or Playwright's download. */
export function chromePath(): string | undefined {
  const downloads = join(homedir(), ".cache/ms-playwright");
  return [
    process.env.PUPPETEER_EXECUTABLE_PATH,
    "/usr/bin/google-chrome-stable",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    ...(existsSync(downloads) ? readdirSync(downloads) : [])
      .filter((name) => /^chromium-\d+$/.test(name))
      .map((name) => join(downloads, name, "chrome-linux64/chrome")),
  ].find((path) => path && existsSync(path));
}

export interface Installer {
  browser: Browser;
  url: string;
  open(viewport: keyof typeof VIEWPORTS, scenario?: string): Promise<Page>;
  close(): Promise<void>;
}

export async function startInstaller(): Promise<Installer> {
  const built = await build({
    entryPoints: { app: join(INSTALLER, "src/web/entry.ts"), callback: join(INSTALLER, "src/web/callback.ts") },
    bundle: true, write: false, format: "esm", splitting: true, outdir: "/",
    target: "es2021", external: ["/fonts/*"], define: { "import.meta.env": "{}" },
    plugins: [{
      // The same swap as installer/vite.web.config.ts.
      name: "web-host",
      setup: (b) => b.onResolve({ filter: /^\.\/desktop$/ }, () => ({ path: join(INSTALLER, "src/platform/web.ts") })),
    }],
  });
  const files = new Map(built.outputFiles.map((f) => [f.path, Buffer.from(f.contents)]));
  files.set("/", Buffer.from(
    readFileSync(join(INSTALLER, "web/index.html"), "utf8")
      .replace("../src/web/entry.ts", "/app.js")
      .replace("</head>", '<link rel="stylesheet" href="/app.css"></head>'),
  ));
  files.set("/oauth/callback", Buffer.from(
    readFileSync(join(INSTALLER, "web/oauth/callback.html"), "utf8").replace("../../src/web/callback.ts", "/callback.js"),
  ));
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url ?? "/", "http://localhost");
    const asset = join(PUBLIC, pathname);
    const body = files.get(pathname) ?? (existsSync(asset) ? readFileSync(asset) : null);
    response.writeHead(body ? 200 : 404, { "Content-Type": TYPES[extname(pathname) || ".html"] ?? "text/plain" });
    response.end(body);
  });
  await new Promise<void>((ready) => server.listen(0, "127.0.0.1", ready));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ["--no-sandbox"] });
  return {
    browser,
    url,
    async open(viewport, scenario) {
      const context = await browser.createBrowserContext();
      await context.overridePermissions(url, ["clipboard-read", "clipboard-write"]);
      const page = await context.newPage();
      await page.setViewport(VIEWPORTS[viewport]);
      await page.goto(scenario ? `${url}/?preview=${scenario}` : url);
      await page.waitForSelector("h1");
      return page;
    },
    async close() {
      await browser.close();
      server.close();
    },
  };
}

export const run = <T>(page: Page, source: string) => page.evaluate(source) as Promise<T>;

export const heading = (page: Page) => run<string>(page, 'document.querySelector("h1").textContent');

/** Clicks the enabled button with this text, or else one containing it, as a person would, once it is there. */
export async function press(page: Page, text: string): Promise<void> {
  const found = await page.waitForFunction(
    `(() => {
      const named = [...document.querySelectorAll("button:not(:disabled)")].filter((b) => b.offsetParent)
        .map((b) => [b, b.getAttribute("aria-label") ?? b.textContent]);
      const wanted = ${JSON.stringify(text)};
      return (named.find(([, name]) => name === wanted) ?? named.find(([, name]) => name.includes(wanted)))?.[0];
    })()`,
  );
  const button = found.asElement() as unknown as { evaluate(f: string): Promise<void>; click(): Promise<void> };
  await button.click();
}

export async function headingIs(page: Page, text: string): Promise<void> {
  await page.waitForFunction(`document.querySelector("h1")?.textContent.includes(${JSON.stringify(text)})`);
}

/** Saves a picture when INSTALLER_SHOTS names a folder. For looking at, never compared. */
export async function shot(page: Page, name: string): Promise<void> {
  const folder = process.env.INSTALLER_SHOTS;
  if (folder) await page.screenshot({ path: join(folder, `${name}.png`) as `${string}.png`, fullPage: true });
}
