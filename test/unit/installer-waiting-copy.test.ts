/** A browser cannot always tell that the Cloudflare window was closed, so the waiting screen has to say what to do. */
import { expect, it, vi } from "vitest";

vi.mock("../../installer/src/platform", () => ({ IS_PREVIEW: false }));

// Loaded by name: a typed import would pull the desktop app's packages into the root typecheck.
const load = (file: string) => import(`../../installer/src/i18n/${file}.ts`);

it("tells someone who closed the Cloudflare window how to go on", async () => {
  const { webEn } = await load("web-en");
  const { webEs } = await load("web-es");
  expect(webEn.cloudflare.waitingLede).toMatch(/closed the Cloudflare window, go back/);
  expect(webEs.cloudflare.waitingLede).toMatch(/cerraste la ventana de Cloudflare, vuelve atrás/);
});
