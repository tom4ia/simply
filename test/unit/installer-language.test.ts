/** The web installer's two languages: which one shows, and that the Spanish says everything the English does. */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { en } from "../../installer/src/i18n/en";
import { es } from "../../installer/src/i18n/es";
import { inCurrentLanguage, pickWebLocale, setCurrentLocale } from "../../installer/src/i18n/locale";
import { w, webTextEn } from "../../installer/src/i18n/web-text";
import { webTextEs } from "../../installer/src/i18n/web-text-es";
import { CODING_TOOLS, PERSONAL_AGENTS, type StepAction } from "../../installer/src/web/apps";

const flatten = (node: object, prefix = ""): [string, string][] =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === "string" ? [[prefix + key, value] as [string, string]] : flatten(value as object, `${prefix}${key}.`));

const CATALOGS = [
  { name: "shared screens", english: flatten(en), spanish: new Map(flatten(es)) },
  { name: "web only", english: Object.entries(webTextEn), spanish: new Map(Object.entries(webTextEs)) },
];
const all = (text: string, pattern: RegExp) => (text.match(pattern) ?? []).sort();

describe("which language shows", () => {
  it("asks the address, then the saved choice, then the browser", () => {
    expect(pickWebLocale("?lang=es", "en", "en-US")).toBe("es");
    expect(pickWebLocale("?lang=en", "es", "es-MX")).toBe("en");
    expect(pickWebLocale("", "es", "en-US")).toBe("es");
    expect(pickWebLocale("?preview=failed", "en", "es-AR")).toBe("en");
    for (const browser of ["es", "es-419", "ES-mx"]) expect(pickWebLocale("", null, browser), browser).toBe("es");
  });

  it("is English for anything else, and skips an answer it does not have", () => {
    for (const browser of ["en-GB", "it-IT", "pt-BR", "est", "", undefined]) expect(pickWebLocale("", null, browser)).toBe("en");
    expect(pickWebLocale("?lang=fr", "es", "en")).toBe("es");
    expect(pickWebLocale("?lang=", "it", "es")).toBe("es");
  });
});

describe.each(CATALOGS)("the Spanish for $name", ({ english, spanish }) => {
  it("has every key the English has, and no other", () => {
    expect(english.length).toBeGreaterThan(100);
    expect([...spanish.keys()].sort()).toEqual(english.map(([key]) => key).sort());
  });

  it("keeps every placeholder", () => {
    for (const [key, text] of english) {
      // The browser's own English words, which Spanish replaces.
      if (key === "error.browser") continue;
      expect(all(spanish.get(key)!, /\{\w+\}/g), key).toEqual(all(text, /\{\w+\}/g));
    }
  });

  it("keeps links and the names on other apps' screens", () => {
    for (const [key, text] of english) {
      expect(all(spanish.get(key)!, /\*\*.+?\*\*/g), key).toEqual(all(text, /\*\*.+?\*\*/g));
      expect(all(spanish.get(key)!, /https?:\/\/[\w./:-]*\w/g), key).toEqual(all(text, /https?:\/\/[\w./:-]*\w/g));
    }
  });

  it("is translated, writes simply in lowercase, and says tú", () => {
    const same = english.filter(([key, text]) => spanish.get(key) === text && /[a-z]{2}/.test(text)).map(([, text]) => text);
    expect(same.filter((text) => !["simply", "Apps", "English", "Italiano", "{message}.", "Claude Code", "Cursor", "Devin", "Codex CLI", "OpenCode", "ChatGPT"].includes(text))).toEqual([]);
    for (const [key, text] of spanish) {
      expect(text.trim(), key).not.toBe("");
      expect(text, key).not.toMatch(/\bSimply\b|\bvos\b|\bvosotros\b|\busted(es)?\b|\bordenador|\bmempal\b(?!\.)/);
    }
  });
});

describe("the guides in Spanish", () => {
  const LINK = "https://mempal.sample.workers.dev/mcp";
  const guides = () => [...PERSONAL_AGENTS, ...CODING_TOOLS].map((app) => ({ name: app.name, steps: app.steps(LINK) }));

  it("have the same steps, and copy the same links, commands and settings", () => {
    setCurrentLocale("en");
    const english = guides();
    setCurrentLocale("es");
    const spanish = guides();
    setCurrentLocale("en");
    const prose = (text: string) => /^(Use|Usa|Connect to|Conéctate a) /.test(text);
    const pasted = (action?: StepAction) => (action?.kind === "copy" ? action.text : action?.url);
    english.forEach(({ name, steps }, i) => {
      expect(spanish[i].steps.length, name).toBe(steps.length);
      expect(steps.filter((s) => s.signsIn), name).toHaveLength(1);
      steps.forEach((step, n) => {
        const [a, b] = [pasted(step.action), pasted(spanish[i].steps[n].action)];
        if (a && prose(a)) {
          expect(b, name).not.toBe(a);
          expect(all(b!, /https?:\/\/[\w./:-]*\w|S256|MCP|OAuth|Streamable HTTP/g)).toEqual(all(a, /https?:\/\/[\w./:-]*\w|S256|MCP|OAuth|Streamable HTTP/g));
        } else expect(b, name).toBe(a);
      });
    });
  });
});

describe("an error already on screen", () => {
  it("follows a change of language, with what is inside it", () => {
    setCurrentLocale("en");
    const error = w("error.stopped", { detail: w("cloudflare.said", { message: "Verify your email first" }) });
    expect(error).toContain('Cloudflare said: "Verify your email first" Sign in again');
    setCurrentLocale("es");
    const spanish = inCurrentLanguage(error);
    expect(spanish).toContain("Cloudflare respondió: “Verify your email first” Vuelve a iniciar sesión");
    setCurrentLocale("en");
    expect(inCurrentLanguage(spanish)).toBe(error);
    expect(inCurrentLanguage("from somewhere else")).toBe("from somewhere else");
  });
});

it("leaves the desktop app in English and Italian", () => {
  const source = readFileSync(resolve(import.meta.dirname, "../../installer/src/i18n/index.ts"), "utf8");
  expect(source).toContain(": { en, it, es: en };");
  expect(source).not.toMatch(/value: "es"/);
});
