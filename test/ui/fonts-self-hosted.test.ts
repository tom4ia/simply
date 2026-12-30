import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const html = readFileSync(resolve(ROOT, "public/index.html"), "utf8");
const css = readFileSync(resolve(ROOT, "public/css/main.css"), "utf8");

describe("dashboard fonts", () => {
  it("does not load Google Fonts", () => {
    expect(html).not.toMatch(/fonts\.googleapis\.com/);
    expect(html).not.toMatch(/Lora|Geist/);
  });
  it("self-hosts Geist and Geist Mono with their licenses", () => {
    for (const f of ["geist-latin-wght-normal.woff2", "geist-mono-latin-wght-normal.woff2", "Geist-OFL.txt", "GeistMono-OFL.txt"]) {
      expect(existsSync(resolve(ROOT, "public/fonts", f)), f).toBe(true);
    }
    expect(css).toMatch(/@font-face\s*{[^}]*font-family:\s*'?Geist'?;/);
    expect(css).toMatch(/@font-face\s*{[^}]*font-family:\s*'?Geist Mono'?;/);
  });
  it("points the font tokens at the new families", () => {
    expect(css).toMatch(/--font-serif:\s*'Geist'/);
    expect(css).toMatch(/--font-sans:\s*'Geist'/);
    expect(css).toMatch(/--font-display:\s*'Geist'/);
  });
});
