/**
 * The installer's web target (`installer/vite.web.config.ts`): the same screens
 * as the desktop app behind one host adapter. What is pinned here is what a
 * reviewer cannot see on screen: that Tauri stays behind the adapter, and that
 * the preview has no way to send anything.
 */
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import {
  MIN_PASSWORD_LENGTH,
  checkPassword,
  generatePassword,
  strengthScore,
} from "../../installer/src/platform/password";
import { PERSONAL_AGENTS } from "../../installer/src/web/apps";

const SRC = resolve(import.meta.dirname, "../../installer/src");
const read = (rel: string) => readFileSync(resolve(SRC, rel), "utf8");
const files = (readdirSync(SRC, { recursive: true }) as string[])
  .map((f) => f.replaceAll("\\", "/"))
  .filter((f) => f.endsWith(".ts"));

describe("the host adapter", () => {
  it("is the only place Tauri is imported", () => {
    const importers = files.filter((f) => /from "@tauri-apps\//.test(read(f)));
    expect(importers).toEqual(["platform/desktop.ts"]);
  });

  it("exports the same names from both hosts", () => {
    const names = (f: string) =>
      [...read(f).matchAll(/^export const (\w+)/gm)].map((m) => m[1]).sort();
    expect(names("platform/web.ts")).toEqual(names("platform/desktop.ts"));
  });
});

describe("the preview", () => {
  it("has no network, storage or logging call to leak a password through", () => {
    const web = read("platform/web.ts");
    const live = web.slice(web.indexOf("function liveBackend()"), web.indexOf("const backend: CloudflareBackend"));
    expect(live).toContain("createBackend(");
    const sources = { web: web.replace(live, ""), preview: read("platform/preview.ts"), password: read("platform/password.ts") };
    for (const [name, source] of Object.entries(sources)) {
      expect(source, name).not.toMatch(
        /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|console\./,
      );
    }
  });

  it("is what gets built until every live setting is present", () => {
    const web = read("platform/web.ts");
    expect(web).toContain("IS_PREVIEW = !(clientId && scopes && bridge)");
    expect(web).toContain("IS_PREVIEW ? previewBackend : liveBackend()");
  });
});

describe("the browser password helpers", () => {
  it("generates the desktop app's format", () => {
    const a = generatePassword();
    expect(a).toMatch(/^([a-hjkmnp-z2-9]{5}-){3}[a-hjkmnp-z2-9]{5}$/);
    expect(a).not.toBe(generatePassword());
    expect(a.length).toBeGreaterThanOrEqual(MIN_PASSWORD_LENGTH);
    expect(strengthScore(a)).toBeGreaterThanOrEqual(3);
  });

  it("does not call an easy password good", () => {
    for (const weak of ["aaaaaaaaaaaa", "password1234", "123456789012", "qwertyqwerty"]) {
      expect(strengthScore(weak), weak).toBeLessThan(3);
    }
  });

  it("never claims a breach lookup ran", () => {
    expect(checkPassword("anything at all").online).toBe(false);
  });
});

describe("the personal agents in the Tools step", () => {
  const named = (status: string) => PERSONAL_AGENTS.filter((a) => a.status === status).map((a) => a.name);

  it("offers steps only where the maker documents them, and names the rest", () => {
    expect(named("ready")).toEqual(["Dots", "Grok Bot", "Claude Duet", "Manus", "ChatGPT", "Claude"]);
    expect(named("unconfirmed")).toEqual(["Muse", "Pana"]);
    expect(named("unsupported")).toEqual(["Instinct"]);
  });

  it("gives an app that is not ready nothing to open", () => {
    for (const app of PERSONAL_AGENTS) expect("open" in app, app.name).toBe(app.status === "ready");
  });
});
