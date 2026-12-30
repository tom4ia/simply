/** What the web installer's bridge must refuse, and the promises made about it. */
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ALLOWED, allowedTarget } from "../../bridge/src/index";
import { SETTINGS_BODY, SETTINGS_KEY } from "../../installer/src/cloudflare/search";
import { CONFIG_KEY } from "../../src/config";
import { authorizeUrl, challengeFor, codeFrom, randomToken, readCallback } from "../../installer/src/cloudflare/oauth";
import { ACCOUNT, BRIDGE, FakeCloudflare, SITE } from "../helpers/fake-cloudflare";

const ROOT = resolve(import.meta.dirname, "../..");
const read = (path: string) => readFileSync(resolve(ROOT, path), "utf8");

let cf: FakeCloudflare;
beforeEach(() => {
  cf = new FakeCloudflare();
  cf.tokens.add("t");
});

const call = (path: string, init: RequestInit = {}, origin: string | null = SITE) => {
  const headers = new Headers({ Authorization: "Bearer t", ...(init.headers as Record<string, string>) });
  if (origin) headers.set("Origin", origin);
  return cf.throughBridge(new Request(`${BRIDGE}${path}`, { ...init, headers }));
};

describe("who may use it", () => {
  it("answers only the installer's exact origin", async () => {
    for (const origin of [null, "null", "https://evil.example", `${SITE}.evil.example`, "http://install.example"]) {
      const response = await call("/api/accounts", {}, origin);
      expect(response.status, String(origin)).toBe(403);
      expect(response.headers.get("Access-Control-Allow-Origin")).toBeNull();
    }
    expect(cf.upstream).toEqual([]);
    expect((await call("/api/accounts")).status).toBe(200);
  });

  it("does nothing until it is configured", async () => {
    const request = new Request(`${BRIDGE}/api/accounts`, { headers: { Origin: "" } });
    expect((await cf.throughBridge(request, { ALLOWED_ORIGIN: "", CF_OAUTH_CLIENT_ID: "" })).status).toBe(503);
  });
});

describe("what it relays", () => {
  const at = (rest: string) => `/accounts/${ACCOUNT}${rest}`;

  it("refuses everything the installer does not do", () => {
    const refused: [string, string, string?][] = [
      ["GET", "/user"],
      ["GET", "/zones"],
      ["GET", "/user/tokens"],
      ["DELETE", at("/workers/scripts/mempal")],
      ["DELETE", at("/workers/scripts/simply")],
      ["GET", at("/workers/scripts/simply")],
      ["GET", at("/workers/scripts/simply/secrets")],
      ["DELETE", at("/workers/scripts/simply/secrets/AUTH_TOKEN")],
      ["DELETE", at("/d1/database/x")],
      ["PUT", at("/workers/scripts/another-worker")],
      ["GET", at("/workers/scripts/mempal")],
      ["GET", at("/workers/scripts/mempal/secrets")],
      ["POST", at("/workers/scripts/mempal/secrets")],
      ["DELETE", at("/workers/scripts/mempal/secrets/AUTH_TOKEN")],
      ["PUT", at("/workers/scripts/mempal/secrets/AUTH_TOKEN")],
      ["PUT", at("/workers/scripts/another-worker/secrets")],
      ["PUT", at("/workers/scripts/mempal/secrets"), "x=1"],
      ["POST", at("/d1/database/some-id/query")],
      ["POST", at("/d1/database/some-id/export")],
      ["GET", at("/storage/kv/namespaces/x/keys")],
      ["GET", at("/vectorize/v2/indexes/other")],
      ["GET", at("/members")],
      ["GET", "/accounts/not-an-id/workers/scripts"],
      ["GET", `${at("/workers/scripts")}/../../../user`],
      ["GET", at("/workers%2Fscripts")],
      ["GET", `${at("/workers/scripts")}\n`],
      ["GET", "/accounts", "name=x"],
      ["GET", "/accounts", "per_page=50&per_page=50"],
      ["GET", at("/workers/scripts"), "per_page=1"],
    ];
    for (const [method, path, query] of refused) {
      expect(allowedTarget(method, path, new URLSearchParams(query)), `${method} ${path}?${query}`).toBeNull();
    }
  });

  it("relays the same calls for both Worker names, and for nothing that resembles them", () => {
    const calls = [
      ["GET", "/settings"], ["PUT", ""], ["PUT", "/secrets"], ["PUT", "/schedules"],
      ["POST", "/subdomain"], ["POST", "/assets-upload-session"],
    ];
    const allowed = (name: string) =>
      calls.filter(([method, rest]) => allowedTarget(method, at(`/workers/scripts/${name}${rest}`), new URLSearchParams()));
    expect(allowed("simply")).toEqual(calls);
    expect(allowed("mempal")).toEqual(calls);
    for (const other of [
      "simply2", "xsimply", "simply-db", "Simply", "SIMPLY", "mempal2", "xmempal", "mempal-bridge", "simplymempal",
      "simply|mempal", "simply/mempal", "simply%20", "simply.", "simpl", "", ".*",
    ]) {
      expect(allowed(other), other).toEqual([]);
    }
    for (const index of ["simply-vectors", "simply"]) {
      expect(allowedTarget("GET", at(`/vectorize/v2/indexes/${index}`), new URLSearchParams()), index).toBeNull();
    }
  });

  it("can never delete, and never reads a database", () => {
    expect(ALLOWED.map((r) => r.method)).not.toContain("DELETE");
    expect(ALLOWED.some((r) => r.path.test(at("/d1/database/some-id/query")))).toBe(false);
  });

  it.each(["simply", "mempal"])("sets the password of %s and no other secret", async (name) => {
    cf.scripts.set(name, { bindings: [] });
    const put = (body: string) => call(`/api${at(`/workers/scripts/${name}/secrets`)}`, { method: "PUT", body });
    const good = { name: "AUTH_TOKEN", text: "a new password", type: "secret_text" };
    for (const body of [
      "",
      "[]",
      "not json",
      JSON.stringify([good]),
      JSON.stringify({ ...good, name: "OTHER" }),
      JSON.stringify({ ...good, type: "plain_text" }),
      JSON.stringify({ ...good, text: "short" }),
      JSON.stringify({ ...good, text: 123456789012 }),
      JSON.stringify({ ...good, text: "x".repeat(9000) }),
    ]) {
      expect((await put(body)).status, body.slice(0, 80)).toBe(400);
    }
    expect(cf.upstream).toEqual([]);

    expect((await put(JSON.stringify({ ...good, extra: "dropped" }))).status).toBe(200);
    expect(cf.scripts.get(name)!.bindings).toEqual([good]);
    expect(cf.upstream.map((u) => u.url).join()).not.toContain("password");
  });

  it("stores a new install's search settings and no other value", async () => {
    const kv = "0".repeat(32);
    cf.kv.push({ id: kv, title: "mempal-oauth" });
    const put = (key: string, body: string) =>
      call(`/api${at(`/storage/kv/namespaces/${kv}/values/${key}`)}`, { method: "PUT", body });
    for (const body of ["", "{}", `${SETTINGS_BODY} `, JSON.stringify({ TEAM_MODE: "on" }), "x".repeat(9000)]) {
      expect((await put(SETTINGS_KEY, body)).status, body.slice(0, 80)).toBe(400);
    }
    expect((await put("another-key", SETTINGS_BODY)).status).toBe(403);
    expect(allowedTarget("GET", at(`/storage/kv/namespaces/${kv}/values/${SETTINGS_KEY}`), new URLSearchParams())).toBeNull();
    expect(cf.upstream).toEqual([]);

    expect((await put(SETTINGS_KEY, SETTINGS_BODY)).status).toBe(200);
    expect([...cf.kvValues]).toEqual([[`${kv}/${CONFIG_KEY}`, SETTINGS_BODY]]);
  });

  it("stays on Cloudflare's API whatever the path says", async () => {
    for (const path of ["/api//evil.example/", "/api/@evil.example", "/api/%2e%2e/user", "/api/../oauth/x", "/elsewhere"]) {
      expect((await call(path)).status, path).toBeGreaterThanOrEqual(400);
    }
    expect(cf.upstream).toEqual([]);
  });

  it("passes on the access and the content type, and no other header", async () => {
    await call("/api/accounts", { headers: { "X-Forwarded-For": "1.2.3.4", "User-Agent": "someone" } });
    expect([...cf.upstream[0].headers.keys()]).toEqual(["authorization"]);
  });

  it("needs a sign-in", async () => {
    const request = new Request(`${BRIDGE}/api/accounts`, { headers: { Origin: SITE } });
    expect((await cf.throughBridge(request)).status).toBe(401);
  });

  it("covers the names the Deploy button and the command line use, which existing installs have", () => {
    const wrangler = read("wrangler.jsonc");
    expect(wrangler).toContain('"name": "mempal"');
    expect(wrangler).toContain('"index_name": "mempal-vectors"');
  });
});

describe("the sign-in", () => {
  it("hands the page only the short-lived access token", async () => {
    const body = JSON.stringify({ code: "good-code", code_verifier: "v".repeat(43) });
    const response = await call("/oauth/token", { method: "POST", body });
    expect(await response.json()).toEqual({ access_token: "token-1" });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("refuses a request without a PKCE verifier", async () => {
    for (const body of ["", "[]", "null", "{}", '{"code":"good-code"}', '{"code":"good-code","code_verifier":"short"}']) {
      expect((await call("/oauth/token", { method: "POST", body })).status, body).toBe(400);
    }
    expect(cf.upstream).toEqual([]);
  });

  it("makes the standard PKCE challenge", async () => {
    expect(await challengeFor("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk")).toBe(
      "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
    );
    expect(randomToken()).toMatch(/^[\w-]{43}$/);
  });

  it("asks for exactly the configured scopes", () => {
    const config = { clientId: "c", scopes: "one two", redirectUri: `${SITE}/oauth/callback` };
    const url = new URL(authorizeUrl(config, "s", "ch"));
    expect(url.origin + url.pathname).toBe("https://dash.cloudflare.com/oauth2/auth");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      response_type: "code",
      client_id: "c",
      redirect_uri: `${SITE}/oauth/callback`,
      scope: "one two",
      state: "s",
      code_challenge: "ch",
      code_challenge_method: "S256",
    });
  });

  it("ignores an answer to another sign-in, and reports a refusal of this one", () => {
    expect(codeFrom(readCallback("?code=x&state=other"), "mine")).toBeNull();
    expect(codeFrom(readCallback("?code=x"), "")).toBeNull();
    expect(codeFrom(readCallback("?code=x&state=mine"), "mine")).toBe("x");
    expect(() => codeFrom(readCallback("?error=access_denied&state=mine"), "mine")).toThrow();
  });
});

describe("nothing is kept", () => {
  it("has no storage and no logging, in the bridge or in the page", () => {
    const files = ["client", "backend", "provision", "names", "mempal", "oauth", "popup", "bundle"].map(
      (f) => `installer/src/cloudflare/${f}.ts`,
    );
    for (const file of ["bridge/src/index.ts", "installer/src/web/callback.ts", ...files]) {
      expect(read(file), file).not.toMatch(/console\.|localStorage|sessionStorage|indexedDB|document\.cookie/);
    }
    const config = read("bridge/wrangler.jsonc");
    expect(config).toContain('"observability": { "enabled": false }');
    expect(config).toContain('"logpush": false');
    expect(config).not.toMatch(/kv_namespaces|d1_databases|r2_buckets|durable_objects|analytics_engine|tail_consumers/);
  });
});
