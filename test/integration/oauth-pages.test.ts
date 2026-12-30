import { describe, it, expect } from "vitest";
import worker from "../../src/index";
import { makeTestEnv } from "../helpers/make-env";
import { handleOAuthAuthorize } from "../../src/oauth/authorize";
import { loginHtml, authorizeErrorHtml, pageLocale } from "../../src/oauth/pages";
import type { Env } from "../../src/env";

const ctx = { waitUntil: (_: Promise<any>) => { } } as any;

const PAYLOAD = "<img src=x onerror=alert(1)>";
const ESCAPED = "&lt;img src=x onerror=alert(1)&gt;";

describe("OAuth pages escaping", () => {
  it("escapes the sign-in page error text", () => {
    const html = loginHtml(PAYLOAD);
    expect(html).toContain(ESCAPED);
    expect(html).not.toContain(PAYLOAD);
  });

  it("escapes the error page hint", () => {
    const html = authorizeErrorHtml(PAYLOAD);
    expect(html).toContain(ESCAPED);
    expect(html).not.toContain(PAYLOAD);
  });

  it("escapes the error page detail", () => {
    const html = authorizeErrorHtml("hint", PAYLOAD);
    expect(html).toContain(ESCAPED);
    expect(html).not.toContain(PAYLOAD);
  });

  it("never renders a client_id payload raw in the served body", async () => {
    const env: Env = makeTestEnv();
    const url = "http://localhost/oauth/authorize?client_id=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E";
    const res = await worker.fetch(new Request(url), env, ctx);
    const html = await res.text();
    expect(html).not.toContain(PAYLOAD);
    expect(html).not.toContain("onerror");
  });
});

describe("the sign-in page", () => {
  const open = (language: string | null, init: RequestInit = {}, clientName: string | undefined = "Claude", redirectUri = "https://claude.ai/callback") => {
    const env = makeTestEnv();
    (env as any).OAUTH_PROVIDER = {
      parseAuthRequest: async () => ({ clientId: "c", scope: [], redirectUri }),
      lookupClient: async () => ({ clientName }),
    };
    return handleOAuthAuthorize(
      new Request("http://localhost/oauth/authorize", { ...init, headers: language ? { "Accept-Language": language } : {} }),
      env,
    );
  };

  it("reads the browser's first language", () => {
    const locale = (value?: string) => pageLocale(new Request("http://localhost/", { headers: value ? { "Accept-Language": value } : {} }));
    expect([locale("es"), locale("es-AR,en;q=0.9"), locale("ES-419;q=1")]).toEqual(["es", "es", "es"]);
    expect([locale(), locale("en-US,es;q=0.9"), locale("est"), locale("*")]).toEqual(["en", "en", "en", "en"]);
  });

  it("is in Spanish for a Spanish browser, and in English otherwise", async () => {
    const es = await (await open("es-AR,es;q=0.9")).text();
    expect(es).toContain('<html lang="es">');
    expect(es).toContain("Conectar</button>");
    expect(es).not.toMatch(/Enter your|Connect<|password you chose/);
    const en = await (await open(null)).text();
    expect(en).toContain('<html lang="en">');
    expect(en).toContain("Connect</button>");
  });

  it("refuses a wrong password in the same language", async () => {
    const res = await open("es", { method: "POST", body: new URLSearchParams({ password: "nope" }) });
    expect(res.status).toBe(401);
    expect(await res.text()).toContain("El token no es válido");
  });

  it("explains a link that did not start in an app in the same language", async () => {
    const env = makeTestEnv();
    (env as any).OAUTH_PROVIDER = { parseAuthRequest: async () => { throw new Error("Invalid client"); } };
    const res = await handleOAuthAuthorize(new Request("http://localhost/oauth/authorize", { headers: { "Accept-Language": "es" } }), env);
    expect(await res.text()).toContain("No se pudo iniciar sesión");
  });

  // Anyone can register a client and send its sign-in link, so the page has to
  // say where the access goes before it takes a password.
  it("names who is asking and where the sign-in goes, and escapes both", async () => {
    const html = await (await open(null)).text();
    expect(html).toContain("<b>Claude</b> is asking for access");
    expect(html).toContain("you go to <b>claude.ai</b>");
    expect(await (await open(null, {}, PAYLOAD, "cursor://anysphere.cursor-mcp/cb")).text()).toContain("cursor://anysphere.cursor-mcp</b>");
    expect(await (await open(null, {}, PAYLOAD)).text()).not.toContain(PAYLOAD);
  });

  it("cannot be framed by another site or cached", async () => {
    const { headers } = await open(null);
    expect(headers.get("Content-Security-Policy")).toBe("frame-ancestors 'none'");
    expect(headers.get("X-Frame-Options")).toBe("DENY");
    expect(headers.get("Cache-Control")).toBe("no-store");
  });
});
