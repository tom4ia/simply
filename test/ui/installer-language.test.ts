/** The web installer's ES / EN switch in a real browser: what decides the language, and that changing it loses nothing. */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Page } from "puppeteer-core";
import { VIEWPORTS, chromePath, heading, headingIs, press, run, startInstaller, type Installer } from "../helpers/installer-page";

const PASSWORD = "not a real password";
const values = (page: Page) => run<string[]>(page, '[...document.querySelectorAll("input")].map((i) => i.value)');
const text = (page: Page) => run<string>(page, 'document.querySelector(".screen").textContent');
const switchTo = (page: Page, name: "Español" | "English") => press(page, name);

describe.skipIf(!chromePath())("the language switch", () => {
  let installer: Installer;
  beforeAll(async () => { installer = await startInstaller(); }, 60_000);
  afterAll(() => installer?.close());

  const visit = async (query: string, before?: string) => {
    const context = await installer.browser.createBrowserContext();
    const page = await context.newPage();
    // Tall enough not to scroll: the preview's own bar would cover the switch.
    await page.setViewport(VIEWPORTS.desktop);
    if (before) await page.evaluateOnNewDocument(before);
    await page.goto(`${installer.url}/${query}`);
    await page.waitForSelector("h1");
    return page;
  };
  const toProgress = async (page: Page) => {
    await press(page, "Crear una memoria de simply");
    await press(page, "Solo yo");
    await page.type(".input-wrap input", PASSWORD);
    await page.type(".field-stack > input", PASSWORD);
    await press(page, "Continuar a Cloudflare");
    await press(page, "Iniciar sesión con Cloudflare");
  };

  it("opens in the language of the link, and remembers a change over a reload", async () => {
    const page = await visit("?lang=es");
    expect(await heading(page)).toBe("Configura tu memoria de simply");
    expect(await run(page, "document.documentElement.lang")).toBe("es");
    await page.goto(installer.url);
    await headingIs(page, "Configura tu memoria");
    await page.goto(`${installer.url}/?lang=es`);
    await switchTo(page, "English");
    expect(await heading(page)).toBe("Set up your simply memory");
    expect(await run(page, "document.documentElement.lang")).toBe("en");
    expect(await run(page, 'document.activeElement.getAttribute("aria-label") + document.activeElement.getAttribute("aria-pressed")')).toBe("Englishtrue");
    await page.reload();
    await headingIs(page, "Set up your simply memory");
    await page.close();
  }, 60_000);

  it("follows the browser, and works with storage blocked", async () => {
    const spanish = 'Object.defineProperty(navigator, "language", { get: () => "es-MX" });';
    const blocked = 'for (const name of ["localStorage", "sessionStorage"]) Object.defineProperty(window, name, { get() { throw new DOMException("blocked", "SecurityError"); } });';
    const page = await visit("", spanish + blocked);
    expect(await heading(page)).toBe("Configura tu memoria de simply");
    await switchTo(page, "English");
    expect(await heading(page)).toBe("Set up your simply memory");
    await page.reload();
    await headingIs(page, "Set up your simply memory");
    await page.close();
    const linked = await visit("?lang=es", blocked);
    await linked.reload();
    await headingIs(linked, "Configura tu memoria");
    await linked.close();
  }, 60_000);

  it("keeps what was typed, also a generated password that is showing", async () => {
    const page = await visit("?lang=es");
    await press(page, "Conectar una memoria de simply que ya tengo");
    await press(page, "Tengo una dirección");
    await page.type("input[type=text]", "mempal.sample.workers.dev");
    await page.type("input[type=password]", PASSWORD);
    await switchTo(page, "English");
    await headingIs(page, "Connect to a simply memory");
    expect(await values(page)).toEqual(["mempal.sample.workers.dev", PASSWORD]);
    await page.goto(`${installer.url}/?lang=es`);
    await press(page, "Crear una memoria de simply");
    await press(page, "Solo yo");
    await press(page, "Generar una contraseña segura");
    const made = await values(page);
    await switchTo(page, "English");
    await headingIs(page, "Choose a password");
    expect(await values(page)).toEqual(made);
    expect(await run(page, 'document.querySelector("input").type')).toBe("text");
    await press(page, "Continue to Cloudflare");
    await headingIs(page, "Create or connect your Cloudflare account");
    await page.close();
  }, 60_000);

  it("does not start a running install again, or lose the wait for Cloudflare", async () => {
    const page = await visit("?lang=es&preview=one-account");
    await toProgress(page);
    await headingIs(page, "Termina de iniciar sesión");
    await switchTo(page, "English");
    await headingIs(page, "Finish signing in with Cloudflare");
    await page.waitForFunction('document.querySelectorAll(".checklist .done").length === 2');
    await switchTo(page, "Español");
    expect(await run(page, 'document.querySelectorAll(".checklist .done").length')).toBeGreaterThanOrEqual(2);
    expect(await heading(page)).toBe("Creando tu memoria de simply");
    await headingIs(page, "Conecta tus apps de IA");
    expect(await run(page, 'document.querySelectorAll(".apps").length')).toBe(1);
    await page.close();
  }, 60_000);

  it("translates an error that is already showing", async () => {
    const page = await visit("?lang=es&preview=failed");
    await toProgress(page);
    await press(page, "Cuenta de ejemplo 1");
    await page.waitForSelector(".notice.error");
    expect(await text(page)).toContain("La instalación se detuvo");
    await switchTo(page, "English");
    expect(await text(page)).toContain("Setup stopped while creating your simply memory. Try again.");
    expect(await run(page, 'document.querySelectorAll(".checklist .error").length')).toBe(1);
    await press(page, "Try setup again");
    await headingIs(page, "Create or connect your Cloudflare account");
    await page.close();
  }, 60_000);

  it("keeps the open guide and its step, and waits while an answer is on its way", async () => {
    const page = await visit("?lang=es");
    await press(page, "Conectar una memoria de simply que ya tengo");
    await press(page, "Tengo una dirección");
    await page.type("input[type=text]", "mempal.sample.workers.dev");
    await page.type("input[type=password]", PASSWORD);
    await press(page, "Conectar");
    expect(await run(page, '[...document.querySelectorAll(".lang button")].every((b) => b.disabled)')).toBe(true);
    await press(page, "Solo yo");
    await press(page, "Conectar Claude");
    await press(page, "Ir al paso 4");
    await switchTo(page, "English");
    expect(await run(page, 'document.querySelector(".guide").getAttribute("aria-label")')).toBe("How to connect Claude");
    expect(await run(page, 'document.querySelector(".guide .is-current .guide-text").textContent')).toContain("Step 4: Paste the link");
    await page.close();
  }, 60_000);

  it("carries the language to the sign-in window, with or without storage", async () => {
    const said = async (query: string, saved?: string) => {
      const page = await visit("");
      await page.evaluateOnNewDocument("window.close = () => {}");
      if (saved) await run(page, `localStorage.setItem("sb-locale", "${saved}")`);
      await page.goto(`${installer.url}/oauth/callback${query}`);
      await page.waitForFunction('!document.querySelector("#message span")');
      const message = await run<string>(page, 'document.documentElement.lang + ": " + document.querySelector("#message").textContent');
      await page.close();
      return message;
    };
    expect(await said("?code=x&state=abc.es")).toMatch(/^es: Ya iniciaste sesión/);
    expect(await said("?error=denied&state=abc.en", "es")).toMatch(/^es: No se completó/);
    expect(await said("?code=x&state=abc.en")).toBe("en: You're signed in. You can close this window and go back to simply.");
  }, 60_000);
});
