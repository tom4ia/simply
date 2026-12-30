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
import { CODING_TOOLS, PERSONAL_AGENTS, WAITING_APPS, chatPrompt } from "../../installer/src/web/apps";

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

describe("the apps in the Tools step", () => {
  const LINK = "https://simply.sample.workers.dev/mcp";
  const names = (apps: { name: string }[]) => apps.map((a) => a.name);
  const ready = [...PERSONAL_AGENTS, ...CODING_TOOLS];

  it("lists every app, and leaves only Instinct without a guide", () => {
    expect(names(PERSONAL_AGENTS)).toEqual(["Dots", "Grok Bot", "Claude Duet", "Manus", "Pana", "Muse", "ChatGPT", "Claude"]);
    expect(names(CODING_TOOLS)).toEqual(["Claude Code", "Codex CLI", "Cursor", "Devin", "OpenCode"]);
    expect(WAITING_APPS.map((a) => [a.name, a.status])).toEqual([["Instinct", "unsupported"]]);
  });

  it("connects Pana and Muse with one text built from the person's own link", () => {
    const text = chatPrompt(LINK);
    expect(text).toContain(`(Streamable HTTP): ${LINK}\n`);
    expect(text).toContain("at https://simply.sample.workers.dev/.well-known/oauth-authorization-server,");
    expect(text).toContain("Never ask me for my simply password.");
    for (const name of ["Pana", "Muse"]) {
      const [first, signIn] = ready.find((a) => a.name === name)!.steps(LINK);
      expect(first.action, name).toEqual({ kind: "copy", label: "Copy text", text });
      expect(signIn.note, name).toContain("Never type your password in the chat.");
    }
  });

  it("starts each guide with something to copy, signs in once, and ends with a test", () => {
    for (const app of ready) {
      const steps = app.steps(LINK);
      const first = steps[0].action;
      expect(first?.kind === "copy" && first.text, app.name).toContain(LINK);
      expect(steps.filter((s) => s.text.includes("sign-in page opens")), app.name).toHaveLength(1);
      const last = steps.at(-1)!.action;
      expect(last?.kind === "copy" && last.text, app.name).toMatch(
        /^Use simply to remember this: "[^"]+ is connected to my simply memory\." Then read that memory back from simply and show me its text and its ID\.$/,
      );
    }
  });

  it("calls the connection simply, and keeps the id an install from before the rename already uses", () => {
    const copied = (link: string) =>
      CODING_TOOLS.flatMap((app) => app.steps(link)).map((s) => `${s.text} ${s.note ?? ""} ${s.action?.kind === "copy" ? s.action.text : ""}`).join("\n");
    const fresh = copied(LINK);
    expect(fresh).not.toMatch(/mempal/i);
    expect(fresh).toContain(`claude mcp add --transport http simply --scope user "${LINK}"`);
    const old = copied("https://mempal.sample.workers.dev/mcp");
    expect(old).toContain('claude mcp add --transport http mempal --scope user "https://mempal.sample');
    expect(old).toContain("codex mcp login mempal");
    expect(old).toContain("Use simply (the “mempal” server) to remember");
  });

  it("names a source for every app, and shares a connection both ways", () => {
    for (const app of [...ready, ...WAITING_APPS]) expect(app.sources.length, app.name).toBeGreaterThan(0);
    for (const app of ready) {
      if (app.shares) expect(ready.find((a) => a.name === app.shares!.app)?.shares?.app).toBe(app.name);
    }
  });
});
