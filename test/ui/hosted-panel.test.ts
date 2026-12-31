/**
 * The dashboard hosted at heysimply.ai/panel/: which addresses it accepts, what
 * it does with the one in a link, and that a password only ever goes to the
 * address it was typed for.
 */
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import vm from "node:vm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PANEL_ADDRESS, panelUrl } from "../../installer/src/web/panel";
import { buildPanel, CSP, HEADERS } from "../../scripts/build-panel.mjs";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (file: string) => readFileSync(resolve(ROOT, file), "utf8");

const A = "https://simply.ana.workers.dev";
const B = "https://mempal.eva-2.workers.dev";
const link = (address: string) => `#address=${encodeURIComponent(address)}`;

const REJECTED = [
  "", "simply.ana.workers.dev", "http://simply.ana.workers.dev", "https://simply.workers.dev",
  "https://other.ana.workers.dev", "https://simply.ana.workers.dev.evil.com", "https://simply.ana.evil.workers.dev",
  "https://evil.com/https://simply.ana.workers.dev", "https://simply.ana.workers.dev@evil.com",
  "https://user:pw@simply.ana.workers.dev", "https://simply.ana.workers.dev:8443", "https://simply.ana.workers.dev/",
  "https://simply.ana.workers.dev/x", "https://simply.ana.workers.dev?x", "https://simply.ana.workers.dev#x",
  "https://simply.ana.workers.dev\n", "https://simply.-ana.workers.dev", "https://simply.ana-.workers.dev",
  "https://simply.a_b.workers.dev", "https://simply.аna.workers.dev", "https://simplyxana.workers.dev",
  "https://SIMPLY.ana.workers.dev", "javascript:alert(1)//simply.ana.workers.dev", `https://simply.${"a".repeat(64)}.workers.dev`,
];

function load({ hash = "", stored = {}, status = 200, hosted = true, offline = false }: {
  hash?: string; stored?: Record<string, string>; status?: number; hosted?: boolean; offline?: boolean;
} = {}) {
  const els = new Map<string, any>();
  const store = new Map(Object.entries(stored));
  const calls: { url: string; password: string }[] = [];
  const replaced: string[] = [];
  const listeners = new Map<string, () => void>();
  let reloads = 0;
  const location = { origin: "https://heysimply.ai", pathname: "/panel/", search: "", hash, reload: () => void reloads++ };
  const element = () => ({ textContent: "", value: "", hidden: false, style: {}, setAttribute() {}, classList: { add() {}, remove() {} }, addEventListener() {} });
  const ctx: any = {
    console, location,
    history: { replaceState: (_s: unknown, _t: string, url: string) => { replaced.push(url); location.hash = ""; } },
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    },
    navigator: { language: "en-US" },
    addEventListener: (type: string, run: () => void) => listeners.set(type, run),
    fetch: async (url: string, init: any) => {
      calls.push({ url, password: init.headers.Authorization });
      if (offline) throw new TypeError("Failed to fetch");
      return { ok: status === 200, status, json: async () => ({ code: "invalid_token" }) };
    },
    document: {
      documentElement: { getAttribute: (name: string) => (name === "data-hosted" && hosted ? "true" : null) },
      getElementById: (id: string) => {
        if (!els.has(id)) els.set(id, element());
        return els.get(id);
      },
      querySelectorAll: () => [],
      addEventListener() {},
    },
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const file of ["utils.js", "js/i18n.js", "js/state.js", "js/settings.js", "js/hosted.js", "js/auth.js"]) {
    vm.runInContext(read(`public/${file}`), ctx);
  }
  // app.js registers sheet listeners and then boots; only what init() needs is stood in for.
  vm.runInContext(`
    var shown = 0;
    showApp = () => { shown++ };
    installAuthWatch = initI18n = applyI18nDom = applyLocale = () => {};
    applyTheme = initMemoryView = closeMenu = () => {};
  `, ctx);
  vm.runInContext(read("public/js/app.js"), ctx);
  const signIn = async (password: string, address?: string) => {
    if (address !== undefined) ctx.document.getElementById("auth-url").value = address;
    ctx.document.getElementById("auth-token").value = password;
    await ctx.connect();
  };
  return {
    ctx, store, calls, replaced, location, listeners, signIn,
    el: (id: string) => ctx.document.getElementById(id),
    session: () => vm.runInContext("({ url: WORKER_URL, password: AUTH_TOKEN, shown })", ctx),
    reloads: () => reloads,
  };
}

describe("the addresses the hosted dashboard accepts", () => {
  it("are the two Worker names on workers.dev, and nothing else", () => {
    const { ctx } = load();
    for (const address of [A, B, "https://simply.a.workers.dev"]) {
      expect(ctx.isHostedAddress(address), address).toBe(true);
      expect(PANEL_ADDRESS.test(address), address).toBe(true);
    }
    for (const address of REJECTED) {
      expect(ctx.isHostedAddress(address), address).toBe(false);
      expect(PANEL_ADDRESS.test(address), address).toBe(false);
    }
  });

  it("are the same in the installer, which sends any other address to its own Worker", () => {
    expect(read("public/js/hosted.js")).toContain(`HOSTED_ADDRESS = ${PANEL_ADDRESS}\n`);
    expect(panelUrl(A)).toBe("https://heysimply.ai/panel/#address=https%3A%2F%2Fsimply.ana.workers.dev");
    expect(panelUrl("https://memory.example.com")).toBe("https://memory.example.com");
  });

  it("can be typed without https://, or pasted as the connection link", () => {
    const { ctx } = load();
    for (const typed of ["simply.ana.workers.dev", ` ${A}/ `, `${A}/mcp`, "Simply.Ana.workers.dev"]) expect(ctx.parseTypedAddress(typed), typed).toBe(A);
    for (const typed of ["http://simply.ana.workers.dev", "evil.com", `${A}/x`, `${A}@evil.com`]) expect(ctx.parseTypedAddress(typed), typed).toBe("");
  });
});

describe("a link to the hosted dashboard", () => {
  it("is remembered and leaves the address bar, and asks only for the password", async () => {
    const page = load({ hash: link(A) });
    expect(page.replaced).toEqual(["/panel/"]);
    expect(page.store.get("sb_url")).toBe(A);
    expect(page.el("auth-url").hidden).toBe(true);
    expect(page.el("auth-hosted-note").textContent).toBe("Sign in to simply.ana.workers.dev");
    expect(page.calls).toEqual([]);
    await page.signIn("pw");
    expect(page.calls).toEqual([{ url: `${A}/list?n=1`, password: "Bearer pw" }]);
    expect(page.session()).toEqual({ url: A, password: "pw", shown: 1 });
  });

  it("with an address that isn't allowed is dropped, and says so", () => {
    for (const address of REJECTED) {
      const page = load({ hash: link(address) });
      expect(page.replaced, address).toEqual(["/panel/"]);
      expect(page.store.has("sb_url"), address).toBe(false);
      expect(page.el("auth-url").hidden, address).toBe(false);
      expect(page.el("auth-error").textContent, address).toContain("ignored");
    }
    expect(load({ hash: "#address=%E0%A4%A" }).el("auth-error").textContent).toContain("ignored");
  });

  it("to another address never gets the saved password, and is not remembered before signing in", async () => {
    const page = load({ hash: link(B), stored: { sb_url: A, sb_token: "pw-a" } });
    expect(page.session().shown).toBe(0);
    expect(page.calls).toEqual([]);
    expect(page.el("auth-hosted-note").textContent).toContain("different simply: mempal.eva-2.workers.dev");
    expect(page.el("auth-token").value).toBe("");
    expect(Object.fromEntries(page.store)).toEqual({ sb_url: A, sb_token: "pw-a" });
    await page.signIn("");
    expect(page.calls).toEqual([]);
    await page.signIn("pw-b");
    expect(page.calls).toEqual([{ url: `${B}/list?n=1`, password: "Bearer pw-b" }]);
    expect(Object.fromEntries(page.store)).toEqual({ sb_url: B, sb_token: "pw-b" });
  });

  it("to another address can be turned down, which goes back to the open session", () => {
    const page = load({ hash: link(B), stored: { sb_url: A, sb_token: "pw-a" } });
    expect(page.el("auth-hosted-other").textContent).toBe("Keep using simply.ana.workers.dev");
    page.ctx.switchHostedAddress();
    expect(page.session()).toEqual({ url: A, password: "pw-a", shown: 1 });
  });

  it("to the same address opens the session, and one opened in the same tab starts over", () => {
    const page = load({ hash: link(A), stored: { sb_url: A, sb_token: "pw-a" } });
    expect(page.session()).toEqual({ url: A, password: "pw-a", shown: 1 });
    page.location.hash = "#due/e1";
    page.listeners.get("hashchange")!();
    expect(page.reloads()).toBe(0);
    page.location.hash = link(B);
    page.listeners.get("hashchange")!();
    expect(page.reloads()).toBe(1);
  });
});

describe("signing in on a new device", () => {
  it("asks for the address, says where it is, and refuses any other site", async () => {
    const page = load();
    expect(page.el("auth-url").hidden).toBe(false);
    expect(page.el("auth-hosted-note").textContent).toContain("Workers & Pages");
    await page.signIn("pw", "https://evil.com");
    expect(page.calls).toEqual([]);
    expect(page.el("auth-error").textContent).toContain("not a simply address");
    await page.signIn("pw", "simply.ana.workers.dev");
    expect(page.session()).toEqual({ url: A, password: "pw", shown: 1 });
  });

  it("does not use a saved address that isn't allowed, nor the password beside it", () => {
    const page = load({ stored: { sb_url: "https://evil.com", sb_token: "pw" } });
    expect(page.session().shown).toBe(0);
    expect(page.store.has("sb_token")).toBe(false);
  });

  it("names the address when nothing answers there, and the password when it is wrong", async () => {
    const away = load({ hash: link(A), offline: true });
    await away.signIn("pw");
    expect(away.el("auth-error").textContent).toContain("Could not reach simply.ana.workers.dev");
    const wrong = load({ hash: link(A), status: 401 });
    await wrong.signIn("pw");
    expect(wrong.el("auth-error").textContent).toBe("Wrong password");
    expect(wrong.store.has("sb_token")).toBe(false);
  });

  it("only asks for the password again after signing out or a session that ended", async () => {
    for (const end of ["logout()", "sessionEnded('invalid_token')"]) {
      const page = load({ stored: { sb_url: A, sb_token: "pw-a" } });
      vm.runInContext(end, page.ctx);
      expect(page.store.get("sb_url"), end).toBe(A);
      expect(page.store.has("sb_token"), end).toBe(false);
      expect(page.el("auth-url").hidden, end).toBe(true);
      await page.signIn("pw-new");
      expect(page.calls, end).toEqual([{ url: `${A}/list?n=1`, password: "Bearer pw-new" }]);
    }
  });
});

it("Settings shows the Worker's own links in hosted mode, and the page's when a Worker serves it", () => {
  const hosted = load({ stored: { sb_url: A, sb_token: "pw" } });
  hosted.ctx.renderConnectionLinks();
  expect(hosted.el("connection-link").textContent).toBe(`${A}/mcp`);
  const served = load({ hosted: false, stored: { sb_token: "pw" } });
  served.ctx.renderConnectionLinks();
  expect(served.el("connection-link").textContent).toBe("https://heysimply.ai/mcp");
  expect(served.session().url).toBe("https://heysimply.ai");
});

describe("requests and paths, across every dashboard script", () => {
  const scripts = readdirSync(resolve(ROOT, "public/js")).map((name) => `public/js/${name}`);

  it("send every request to WORKER_URL, but for the known exceptions", () => {
    const others = scripts.flatMap((file) =>
      [...read(file).matchAll(/\bfetch\(\s*([^\s,)]+)/g)].map(([, to]) => `${file.slice(10)} ${to}`))
      .filter((call) => !/ `\$\{WORKER_URL\}/.test(call) && !/ (\/\/|`?\$\{url\})/.test(call));
    // auth.js: connect()'s own checked address, and prose. download-app.js: switched off.
    expect(others.filter((call) => !call.startsWith("auth.js"))).toEqual([
      "download-app.js `https://api.github.com/repos/${SB_REPO}/releases/latest`",
      "settings-panel.js url",
      "update-banner.js hosted",
    ]);
  });

  it("use the page's origin only where a Worker serves the page", () => {
    const uses = scripts.flatMap((file) => read(file).split("\n")
      .filter((line) => line.includes("location.origin")).map((line) => `${file.slice(10)} ${line.trim()}`));
    expect(uses).toEqual([
      "app.js const origin = window.location.origin",
      "auth.js if (url && !url.value) url.value = window.location.origin",
      "settings.js const address = typeof isHostedPanel === 'function' && isHostedPanel() ? WORKER_URL : window.location.origin",
    ]);
  });

  it("have no path from the root of the site, which would leave /panel/", () => {
    for (const file of ["public/index.html", "public/manifest.json", "public/sw.js", ...scripts]) {
      expect(read(file), file).not.toMatch(/(?:src|href)=\\?["']\/|["'`]\/[\w./-]+\.(?:js|css|svg|png|json|woff2)\b/);
    }
  });
});

describe("the built folder", () => {
  let out: string;
  beforeAll(async () => {
    out = join(mkdtempSync(join(tmpdir(), "panel-")), "dist");
    await buildPanel(out, async (name: string) => Buffer.from(name));
  });
  afterAll(() => rmSync(resolve(out, ".."), { recursive: true, force: true }));

  it("is the dashboard marked as hosted, with every file it names inside", () => {
    const html = readFileSync(join(out, "panel/index.html"), "utf8");
    expect(html).toContain('<html lang="en" data-hosted="true">');
    expect(read("public/index.html")).not.toContain("data-hosted");
    const files = [...html.matchAll(/<(?:link|script|img)\b[^>]*?(?:href|src)="([^"]+)"/g)].map(([, file]) => file);
    expect(files.length).toBeGreaterThan(40);
    for (const file of files) expect(existsSync(join(out, "panel", file)), file).toBe(true);
    expect(readFileSync(join(out, "panel/latest-version.txt"), "utf8")).toMatch(/^SB_VERSION = "\d+\.\d+\.\d+"\n$/);
  });

  it("comes with headers that keep the page's requests to itself and workers.dev", () => {
    expect(readFileSync(join(out, "_headers"), "utf8")).toBe(HEADERS);
    expect(HEADERS).toMatch(/^\/panel\/\*\n/);
    expect(HEADERS).toContain("Referrer-Policy: no-referrer");
    expect(CSP).toContain("connect-src 'self' https://*.workers.dev;");
    expect(CSP).toContain("frame-ancestors 'none'");
    expect(CSP).toContain("script-src-elem 'self';");
  });
});
