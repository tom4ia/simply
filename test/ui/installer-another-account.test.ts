/** Finding an existing simply memory must not be a dead end for someone who wanted another Cloudflare account. */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { VIEWPORTS, chromePath, headingIs, press, run, shot, startInstaller, type Installer } from "../helpers/installer-page";

const PASSWORD = "not a real password";
const TEXT = {
  en: {
    create: "Create a new simply memory", solo: "Just me", next: "Continue to Cloudflare", signIn: "Sign in with Cloudflare",
    account: "Sample account 1", found: "We found your existing simply memory", connect: "Connect to it", back: "Back",
    another: "Use another Cloudflare account", waiting: "Finish signing in", choose: "Choose a Cloudflare account",
  },
  es: {
    create: "Crear una memoria de simply", solo: "Solo yo", next: "Continuar a Cloudflare", signIn: "Iniciar sesión con Cloudflare",
    account: "Cuenta de ejemplo 1", found: "Encontramos la memoria de simply que ya tienes", connect: "Conectarme a ella", back: "Atrás",
    another: "Usar otra cuenta de Cloudflare", waiting: "Termina de iniciar sesión", choose: "Elige una cuenta de Cloudflare",
  },
};

describe.skipIf(!chromePath())("the screen for an existing simply memory", () => {
  let installer: Installer;
  beforeAll(async () => { installer = await startInstaller(); }, 60_000);
  afterAll(() => installer?.close());

  for (const viewport of Object.keys(VIEWPORTS) as (keyof typeof VIEWPORTS)[]) {
    for (const lang of ["en", "es"] as const) {
      it(`starts a new sign-in for another account on ${viewport} in ${lang}`, async () => {
        const text = TEXT[lang];
        const page = await installer.open(viewport, `existing&lang=${lang}`);
        await press(page, text.create);
        await press(page, text.solo);
        await page.type(".input-wrap input", PASSWORD);
        await page.type(".field-stack > input", PASSWORD);
        await press(page, text.next);
        await press(page, text.signIn);
        await press(page, text.account);
        await headingIs(page, text.found);

        expect(await run<string[]>(page, '[...document.querySelectorAll(".screen > button")].map((b) => b.textContent)'))
          .toEqual([text.connect, text.another, text.back]);
        expect(await run<string[]>(page, '[...document.querySelectorAll(".screen > .btn-primary")].map((b) => b.textContent)'))
          .toEqual([text.connect]);
        const help = await run<string>(page, '[...document.querySelectorAll(".screen > .footnote")].map((p) => p.textContent).join(" ")');
        expect(help).toContain("“Edit”");
        expect(help).toContain("“Authorize”");
        expect(await run<boolean>(page, "document.documentElement.scrollWidth <= innerWidth")).toBe(true);
        await shot(page, `another-account-${viewport}-${lang}`);

        await press(page, text.another);
        await headingIs(page, text.waiting);
        await headingIs(page, text.choose);
        await page.close();
      }, 60_000);
    }
  }
});
