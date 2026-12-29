/**
 * The password-reset screens, in a real browser. They have no step rail, and
 * the entrance animation used to pull their logo out of the corner and onto the
 * text for as long as it ran.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Page } from "puppeteer-core";
import { VIEWPORTS, chromePath, headingIs, press, run, shot, startInstaller, type Installer } from "../helpers/installer-page";

/** The text the logo touches, with the entrance animation held at its first frame and then finished. */
const OVERLAPS = `(() => {
  const touching = () => {
    const logo = document.querySelector(".brand").getBoundingClientRect();
    return [...document.querySelectorAll(".screen :is(h1, h2, p, li, input, button, .notice, .card)")].filter((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return [...range.getClientRects(), ...(el.matches("p, h1, h2, li") ? [] : [el.getBoundingClientRect()])].some((box) =>
        box.width && box.left < logo.right && box.right > logo.left && box.top < logo.bottom && box.bottom > logo.top);
    }).map((el) => el.textContent.slice(0, 40));
  };
  const entrances = document.getAnimations().filter((a) => a.animationName === "fade-in");
  for (const a of entrances) { a.pause(); a.currentTime = 0; }
  const start = touching();
  for (const a of entrances) a.finish();
  const { x, y } = document.querySelector(".brand").getBoundingClientRect();
  return { entrances: entrances.length, start, settled: touching(), x, y };
})()`;

describe.skipIf(!chromePath())("the password-reset screens", () => {
  let installer: Installer;
  beforeAll(async () => { installer = await startInstaller(); }, 60_000);
  afterAll(() => installer?.close());

  for (const viewport of Object.keys(VIEWPORTS) as (keyof typeof VIEWPORTS)[]) {
    const check = async (page: Page, name: string, title: string) => {
      await headingIs(page, title);
      const seen = await run<{ entrances: number; start: string[]; settled: string[]; x: number; y: number }>(page, OVERLAPS);
      expect(seen.entrances, `${name}: entrance animations`).toBeGreaterThan(0);
      expect(seen.start, `${name}: under the logo while it enters`).toEqual([]);
      expect(seen.settled, `${name}: under the logo at rest`).toEqual([]);
      // The preview's own bar is what puts it lower than the live site's.
      if (viewport === "desktop") expect({ x: seen.x, y: seen.y < 80 }, name).toEqual({ x: 32, y: true });
      await shot(page, `reset-${name}-${viewport}`);
    };
    const toForgot = async (page: Page, address: string) => {
      await press(page, "Connect a simply memory I already have");
      await press(page, "I have an address");
      if (address) await page.type("input[type=text]", address);
      await press(page, "Forgot your password?");
    };
    const toSave = async (page: Page) => {
      await toForgot(page, "mempal.sample.workers.dev");
      await headingIs(page, "Reset your simply password");
      await press(page, "Choose a new password");
      await headingIs(page, "Choose a new simply password");
      await press(page, "Continue");
      await headingIs(page, "Save your new password");
    };

    it(`keep the logo off the text on ${viewport}`, async () => {
      const page = await installer.open(viewport);
      await toForgot(page, "mempal.sample.workers.dev");
      await check(page, "02-forgot", "Reset your simply password");
      await press(page, "Choose a new password");
      await check(page, "03-choose", "Choose a new simply password");
      await press(page, "Continue");
      await check(page, "04-save", "Save your new password");
      await press(page, "I've saved it");
      await check(page, "05-sign-in", "Finish signing in with Cloudflare");
      await check(page, "06-progress", "Changing your simply password");
      await check(page, "07-done", "Your simply password was changed");
      await page.close();
    }, 60_000);

    it(`keep the logo off the text on ${viewport} when the address has to be found`, async () => {
      const page = await installer.open(viewport);
      await toForgot(page, "");
      await check(page, "13-forgot-no-address", "Reset your simply password");
      await press(page, "Sign in with Cloudflare");
      await press(page, "Sample account 1");
      await check(page, "14-pick", "simply memory");
      await press(page, "address");
      await check(page, "15-other-address", "What's your simply memory's address?");
      await page.close();
    }, 60_000);

    for (const [scenario, name] of [["sign-in-error", "10-denied"], ["reset-failed", "09-not-sent"], ["reset-unsure", "11-unsure"]]) {
      it(`keep the logo off the text on ${viewport} after ${scenario}`, async () => {
        const page = await installer.open(viewport, scenario);
        await toSave(page);
        await press(page, "I've saved it");
        await page.waitForFunction('!/Finish signing|Changing your|Save your new/.test(document.querySelector("h1").textContent)');
        await check(page, name, "");
        await page.close();
      }, 60_000);
    }

    it(`show the save button in the primary ink on ${viewport}, hovered too`, async () => {
      const page = await installer.open(viewport);
      const look = () => run<string>(page, `(() => {
        const { backgroundColor, color } = getComputedStyle(document.querySelector(".screen .btn-primary"));
        return backgroundColor + " " + color;
      })()`);
      const hovered = async () => {
        await page.hover(".screen .btn-primary");
        await run(page, "Promise.all(document.getAnimations().map((a) => a.finish()))");
        return look();
      };
      const usual = { rest: await look(), hover: await hovered() };
      await toSave(page);
      await page.mouse.move(0, 0);
      await run(page, "Promise.all(document.getAnimations().map((a) => a.finish()))");
      expect({ rest: await look(), hover: await hovered() }).toEqual(usual);
      expect(usual).toEqual({ rest: "rgb(10, 10, 10) rgb(255, 255, 255)", hover: "rgb(43, 43, 42) rgb(255, 255, 255)" });
      await page.close();
    }, 60_000);
  }
});
