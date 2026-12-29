/** The web installer's Tools step in a real browser: connecting an app with nothing but the screen to go by. */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Page } from "puppeteer-core";
import { CODING_TOOLS, PERSONAL_AGENTS, WAITING_APPS, chatPrompt } from "../../installer/src/web/apps";
import { VIEWPORTS, chromePath, headingIs, press, run, shot, startInstaller, type Installer } from "../helpers/installer-page";

const LINK = "https://mempal.example.com/mcp";
const READY = [...PERSONAL_AGENTS, ...CODING_TOOLS];

/** Every highlighted button on screen. There must only ever be one. */
const primary = (page: Page) => run<string[]>(page,
  '[...document.querySelectorAll(".btn-primary")].filter((b) => b.offsetParent).map((b) => b.getAttribute("aria-label") ?? b.textContent)');
const current = (page: Page) => run<string>(page, 'document.querySelector("[aria-current=step] .guide-text")?.textContent ?? ""');
const status = (page: Page, app: string) => run<string>(page,
  `[...document.querySelectorAll(".apps h3")].find((t) => t.firstChild.textContent === ${JSON.stringify(app)}).querySelector(".badge").textContent`);
/** Copying finishes a moment after the press, and then the next step is the highlighted one. */
const copy = async (page: Page, label: string, then: string) => {
  await press(page, label);
  await page.waitForFunction(`document.querySelector(".guide-next")?.textContent === ${JSON.stringify(then)}`);
};
const clipboard = (page: Page) => run<string>(page, "navigator.clipboard.readText()");

/** Text cut off or pushed past the edge, and anything readable drawn over something else readable. */
const LAYOUT = `(() => {
  const wrong = [];
  if (document.documentElement.scrollWidth > innerWidth) wrong.push("page scrolls sideways");
  const boxes = [...document.querySelectorAll(".screen :is(h1, h2, h3, .lede, .row-sub, .notice, .guide-text, .guide-value, button), .brand")]
    .filter((el) => el.offsetParent || getComputedStyle(el).position === "fixed").map((el) => [el, el.getBoundingClientRect()]);
  for (const [el, box] of boxes) {
    const name = (el.className || el.tagName) + ": " + el.textContent.slice(0, 40);
    if (el.matches(".steprail-mark") && Math.abs(box.width - box.height) > 1) wrong.push("not round: " + name);
    if (box.right > innerWidth + 1 || box.left < 0) wrong.push("off the edge: " + name);
    if (el.matches("button:not(.steprail-mark), .guide-value") && el.scrollWidth > el.clientWidth + 1) wrong.push("cut off: " + name);
    for (const [other, b] of boxes) {
      if (other === el || el.contains(other) || other.contains(el)) continue;
      if (el.closest(".steprail") || other.closest(".steprail")) continue;
      if (Math.min(box.right, b.right) - Math.max(box.left, b.left) > 1 && Math.min(box.bottom, b.bottom) - Math.max(box.top, b.top) > 1)
        wrong.push(name + " over " + other.textContent.slice(0, 40));
    }
  }
  return wrong;
})()`;

describe.skipIf(!chromePath())("the Tools step", () => {
  let installer: Installer;
  beforeAll(async () => { installer = await startInstaller(); }, 60_000);
  afterAll(() => installer?.close());

  const toTools = async (viewport: keyof typeof VIEWPORTS) => {
    const page = await installer.open(viewport);
    await press(page, "Connect a Mempal I already have");
    await press(page, "I have an address");
    await page.type("input[type=text]", "mempal.sample.workers.dev");
    await page.type("input[type=password]", "not a real password");
    await press(page, "Connect");
    // The preview asks nothing here on some paths and about the team on others.
    await page.waitForFunction('document.querySelector("h1").textContent !== "" && !document.querySelector("input[type=password]")');
    if (!(await run<boolean>(page, '!!document.querySelector(".apps")'))) await press(page, "Just me");
    await headingIs(page, "Connect AI apps");
    return page;
  };
  const looksRight = async (page: Page, name: string) => {
    await run(page, "Promise.all(document.getAnimations().filter((a) => a.animationName === 'fade-in').map((a) => a.finish()))");
    expect(await run<string[]>(page, LAYOUT), name).toEqual([]);
    expect(await primary(page), name).toHaveLength(1);
    await shot(page, name);
  };

  for (const viewport of Object.keys(VIEWPORTS) as (keyof typeof VIEWPORTS)[]) {
    it(`connects Dots from the screen alone on ${viewport}`, async () => {
      const page = await toTools(viewport);
      const listed = await run<string[]>(page, '[...document.querySelectorAll(".apps h3")].map((t) => t.firstChild.textContent)');
      expect(listed).toEqual([...READY, ...WAITING_APPS].map((a) => a.name));
      for (const app of WAITING_APPS) expect(await run(page, `!!document.querySelector('[aria-label="Connect ${app.name}"]')`)).toBe(false);
      expect(await primary(page)).toEqual(["Connect Dots"]);
      await looksRight(page, `tools-1-list-${viewport}`);

      await press(page, "Connect Dots");
      expect(await primary(page)).toEqual(["Copy link"]);
      await looksRight(page, `tools-2-dots-first-step-${viewport}`);
      await copy(page, "Copy link", "Open ChatGPT");
      expect(await clipboard(page)).toBe(LINK);
      expect(await primary(page)).toEqual(["Open ChatGPT"]);
      expect(await run(page, 'document.querySelector(".guide-step.is-done .btn-secondary").textContent')).toContain("Copied");

      // Keep the test off the real site: note what would open instead.
      await run(page, "window.opened = []; window.open = (url) => { window.opened.push(url); return null; }; 0");
      await press(page, "Open ChatGPT");
      expect(await run(page, "window.opened")).toEqual(["https://chatgpt.com/plugins"]);

      let steps = 0;
      while ((await primary(page))[0] === "Done, next step") {
        await press(page, "Done, next step");
        expect(await primary(page)).toHaveLength(1);
        steps += 1;
      }
      expect(steps).toBe(8);
      await copy(page, "Copy message", "Yes, it works");
      expect(await clipboard(page)).toMatch(/^Use Mempal to remember this: "Dots is connected/);
      expect(await primary(page)).toEqual(["Yes, it works"]);
      expect(await status(page, "Dots")).toBe("Started");
      await looksRight(page, `tools-4-dots-last-step-${viewport}`);
      await press(page, "Yes, it works");

      // Theirs to say, so it never reads as something the page checked.
      expect(await status(page, "Dots")).toBe("You marked it working");
      expect(await status(page, "ChatGPT")).toBe("Covered by Dots");
      expect(await status(page, "Claude")).toBe("Not started");
      expect(await primary(page)).toEqual(["Continue to connection details"]);
      await looksRight(page, `tools-5-done-${viewport}`);
      await press(page, "Show steps Dots");
      await press(page, "start again");
      expect(await status(page, "ChatGPT")).toBe("Not started");
      await page.close();
    }, 60_000);

    it(`connects Pana and Muse by pasting one text into the chat on ${viewport}`, async () => {
      const page = await toTools(viewport);
      for (const app of ["Pana", "Muse"]) {
        await press(page, `Connect ${app}`);
        // A real Pana has connected with these steps. Nobody has seen Muse do it yet.
        expect(await run(page, 'document.querySelector(".guide .notice")?.textContent ?? ""')).toMatch(app === "Muse" ? /^Not tested with Muse yet/ : /^$/);
        expect(await run(page, 'document.querySelector(".guide-value").textContent')).toBe(chatPrompt(LINK));
        expect(await primary(page)).toEqual(["Copy text"]);
        await copy(page, "Copy text", "Done, next step");
        expect(await clipboard(page)).toBe(chatPrompt(LINK));
        expect(await current(page)).toContain(`Open the sign-in link ${app} sends you`);
        await looksRight(page, `chat-${app.toLowerCase()}-sign-in-${viewport}`);
        await press(page, "Done, next step");
        expect(await current(page)).toContain("a page that doesn't load, that is normal");
        await looksRight(page, `chat-${app.toLowerCase()}-paste-back-${viewport}`);
        await press(page, "Done, next step");
        await copy(page, "Copy message", "Yes, it works");
        await press(page, "Yes, it works");
        expect(await status(page, app)).toBe("You marked it working");
      }
      await page.close();
    }, 60_000);

    it(`keeps every guide readable on ${viewport}, one open at a time`, async () => {
      const page = await toTools(viewport);
      for (const app of READY) {
        await press(page, `Connect ${app.name}`);
        expect(await run(page, 'document.querySelectorAll(".guide").length'), app.name).toBe(1);
        await looksRight(page, `guide-${app.name.toLowerCase().replace(/\W+/g, "-")}-${viewport}`);
        await press(page, `Go to step ${app.steps(LINK).length + 1}`);
        await looksRight(page, `guide-${app.name.toLowerCase().replace(/\W+/g, "-")}-end-${viewport}`);
        await press(page, `Close ${app.name}`);
      }
      await page.close();
    }, 90_000);

    it(`keeps the place after leaving and after a reload on ${viewport}`, async () => {
      const page = await toTools(viewport);
      await press(page, "Connect Claude");
      expect(await run(page, 'document.querySelector(".guide").getAttribute("aria-label")')).toBe("How to connect Claude");
      await copy(page, "Copy link", "Open Claude");
      await press(page, "Go to step 4");
      const place = await current(page);
      expect(place).toContain("Paste the link");
      await looksRight(page, `tools-3-claude-midway-${viewport}`);
      const other = await page.browserContext().newPage();
      await other.bringToFront();
      await page.bringToFront();
      expect(await current(page)).toBe(place);
      await other.close();
      await page.reload();
      await headingIs(page, "Connect AI apps");
      expect(await current(page)).toBe(place);
      expect(await run(page, "JSON.stringify(sessionStorage) + JSON.stringify(localStorage)")).not.toContain("not a real password");
      await page.close();
    }, 60_000);
  }

  it("works with the keyboard alone, and says each step", async () => {
    const page = await toTools("desktop");
    await page.focus('[aria-label="Connect Claude"]');
    await page.keyboard.press("Enter");
    expect(await run(page, "document.activeElement.getAttribute('aria-label') + document.activeElement.getAttribute('aria-expanded')")).toBe("Close Claudetrue");
    for (let i = 0; i < 20 && (await run(page, "document.activeElement.textContent")) !== "Copy link"; i += 1) await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await page.waitForFunction('document.activeElement.textContent === "Open Claude"');
    expect(await run(page, 'document.getElementById(document.activeElement.getAttribute("aria-describedby")).textContent')).toBe("Step 2: Open Connectors in Claude.");
    expect(await run(page, 'document.querySelector(".apps [role=status]").textContent')).toMatch(/^Copied/);
    await page.close();
  }, 60_000);

  it("says so when copying fails, and stays on the step", async () => {
    const page = await toTools("desktop");
    await run(page, 'navigator.clipboard.writeText = () => Promise.reject(new Error("no")); document.execCommand = () => false; 0');
    await press(page, "Connect Claude");
    await press(page, "Copy link");
    await page.waitForFunction('document.querySelector(".guide-failed").textContent.includes("copy it yourself")');
    expect(await primary(page)).toEqual(["Copy link"]);
    await page.close();
  }, 60_000);
});
