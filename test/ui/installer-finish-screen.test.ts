/** The web installer's last screen in a real browser: one way on, and no pointer to links an older simply memory doesn't show. */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Page } from "puppeteer-core";
import { VIEWPORTS, chromePath, headingIs, press, run, shot, startInstaller, type Installer } from "../helpers/installer-page";

const IN_SETTINGS = "always in your dashboard's Settings";
const buttons = (page: Page) => run<string[]>(page, '[...document.querySelectorAll(".screen button")].filter((b) => b.checkVisibility()).map((b) => b.textContent)');
const text = (page: Page) => run<string>(page, 'document.querySelector(".screen").textContent');

describe.skipIf(!chromePath())("the last screen", () => {
  let installer: Installer;
  beforeAll(async () => { installer = await startInstaller(); }, 60_000);
  afterAll(() => installer?.close());

  const install = async (viewport: keyof typeof VIEWPORTS, who: string) => {
    const page = await installer.open(viewport, "one-account");
    await press(page, "Create a new simply memory");
    await press(page, who);
    await page.type(".input-wrap input", "not a real password");
    await page.type(".field-stack > input", "not a real password");
    await press(page, "Continue");
    await press(page, "Sign in with Cloudflare");
    await headingIs(page, "Connect AI apps");
    return page;
  };
  const connect = async (viewport: keyof typeof VIEWPORTS, who: string) => {
    const page = await installer.open(viewport);
    await press(page, "Connect a simply memory I already have");
    await press(page, "I have an address");
    await page.type("input[type=text]", "mempal.sample.workers.dev");
    await page.type("input[type=password]", "not a real password");
    await press(page, "Connect");
    await press(page, who);
    await headingIs(page, "Connect AI apps");
    return page;
  };
  const finish = async (page: Page, name: string) => {
    await press(page, "Finish");
    await headingIs(page, "You're all set");
    expect(await run(page, "document.documentElement.scrollWidth <= innerWidth"), name).toBe(true);
    expect(await run(page, '[...document.querySelectorAll(".btn-primary")].map((b) => b.textContent)'), name).toEqual(["Open your dashboard"]);
    expect(await text(page), name).toContain("MIT licensed");
    await shot(page, name);
  };

  for (const viewport of Object.keys(VIEWPORTS) as (keyof typeof VIEWPORTS)[]) {
    it(`sends a new simply memory to its dashboard's Settings for the links on ${viewport}, also after a reload`, async () => {
      const page = await install(viewport, "Just me");
      await page.reload();
      await headingIs(page, "Connect AI apps");
      await finish(page, `finish-new-${viewport}`);
      expect(await text(page)).toContain(IN_SETTINGS);
      expect(await run(page, '!!document.querySelector("details, .url-card")')).toBe(false);
      expect(await buttons(page)).toEqual(["Open your dashboard", "Star on GitHub"]);
      await page.close();
    }, 60_000);

    it(`shows the links itself for a simply memory it did not install on ${viewport}`, async () => {
      const page = await connect(viewport, "Just me");
      await finish(page, `finish-existing-${viewport}`);
      expect(await text(page)).not.toContain(IN_SETTINGS);
      expect(await buttons(page)).toEqual(["Open your dashboard", "Star on GitHub"]);
      await page.focus("summary");
      await page.keyboard.press("Enter");
      expect(await buttons(page)).toEqual(["Open your dashboard", "Copy", "Copy", "Star on GitHub"]);
      expect(await run(page, '[...document.querySelectorAll(".url-value")].map((v) => v.textContent)'))
        .toEqual(["https://simply.example.com", "https://simply.example.com/mcp"]);
      await shot(page, `finish-existing-open-${viewport}`);
      await page.close();
    }, 60_000);
  }

  it("still tells a team's owner how to invite people", async () => {
    const page = await connect("desktop", "Create a team simply memory");
    await finish(page, "finish-team-desktop");
    expect(await text(page)).toContain("choose Team to invite people");
    await page.close();
  }, 60_000);
});
