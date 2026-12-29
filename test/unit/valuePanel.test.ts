/**
 * The value strip's data (`installer/src/valuePanel.ts`). The render lives in
 * `main.ts` and cannot be imported outside a webview.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";
import { SCREEN_STATS, STAT_ICONS, STAT_KEYS } from "../../installer/src/valuePanel";
import { SCREEN_STEPS, type ScreenName } from "../../installer/src/steps";
import { en } from "../../installer/src/i18n/en";
import { it as itCatalog } from "../../installer/src/i18n/it";

const ROOT = resolve(import.meta.dirname, "../..");

/** Screens carrying real status, the payoff, or a launch mode. */
const SILENT: ScreenName[] = ["progress", "progressFailed", "details", "workerUpdate", "rotation", "stalePassword"];

describe("the value strip", () => {
  it("covers every screen the rail knows about", () => {
    expect(Object.keys(SCREEN_STATS).sort()).toEqual(Object.keys(SCREEN_STEPS).sort());
  });

  it("shows on every screen except the silent ones", () => {
    for (const screen of Object.keys(SCREEN_STATS) as ScreenName[]) {
      expect(SCREEN_STATS[screen], screen).toBe(!SILENT.includes(screen));
    }
  });

  it("has both locales and an icon for every fact, in order", () => {
    expect(STAT_KEYS).toEqual(["value.statSetup", "value.statCost", "value.statData"]);
    expect(Object.keys(STAT_ICONS).sort()).toEqual([...STAT_KEYS].sort());
    for (const [locale, catalog] of Object.entries({ en, it: itCatalog })) {
      for (const key of STAT_KEYS) {
        expect(catalog.value[key.split(".")[1] as keyof typeof catalog.value], `${locale} ${key}`).toBeTruthy();
      }
    }
    expect(itCatalog.value.statSetup).not.toBe(en.value.statSetup);
  });

  // The upstream project's reviews are about upstream, not Mempal.
  it("carries no testimonials", () => {
    for (const file of ["valuePanel.ts", "main.ts", "i18n/en.ts", "i18n/it.ts"]) {
      const source = readFileSync(resolve(ROOT, "installer/src", file), "utf8");
      expect(source, file).not.toMatch(/testimonial|blockquote|Product Hunt|Reddit/i);
    }
  });
});
