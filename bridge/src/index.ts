/**
 * The web installer's bridge: a stateless relay between the installer page and
 * the Cloudflare API, which browsers cannot call directly.
 *
 * What it must keep true:
 *   - it stores and logs nothing: no bindings, no console calls, and request
 *     logging is off in wrangler.jsonc;
 *   - it is not an open proxy: only the calls in ALLOWED are relayed, for two
 *     Worker names and one index name, and nothing can be deleted through it;
 *   - the only secret it can set by itself is the simply memory's password;
 *   - it answers only the installer's own origin;
 *   - it never talks to an installed simply memory, so no memory passes through it.
 */
export interface BridgeEnv {
  ALLOWED_ORIGIN: string;
  CF_OAUTH_CLIENT_ID: string;
}

const API = "https://api.cloudflare.com/client/v4";
const TOKEN_URL = "https://dash.cloudflare.com/oauth2/token";
const REVOKE_URL = "https://dash.cloudflare.com/oauth2/revoke";

const MAX_SMALL_BODY = 8 * 1024;
const MAX_API_BODY = 30 * 1024 * 1024;

import { WORKER_NAMES } from "../../installer/src/cloudflare/names";
import { SETTINGS_BODY, SETTINGS_KEY } from "../../installer/src/cloudflare/search";

/** The only Workers and index the installer touches: new installs, and those from before the rename. */
const SCRIPT = `(?:${WORKER_NAMES.join("|")})`;
const INDEX = "mempal-vectors";

interface Rule {
  method: "GET" | "POST" | "PUT";
  path: RegExp;
  /** Query parameters this call may carry. Any other is refused. */
  query?: Record<string, RegExp>;
}

const account = (rest: string) => new RegExp(`^/accounts/[0-9a-f]{32}${rest}$`);
const PER_PAGE = /^\d{1,3}$/;
const SECRETS = account(`/workers/scripts/${SCRIPT}/secrets`);
const SETTINGS = account(`/storage/kv/namespaces/[0-9a-f]{32}/values/${SETTINGS_KEY}`);

export const ALLOWED: readonly Rule[] = [
  { method: "GET", path: /^\/accounts$/, query: { per_page: PER_PAGE } },
  { method: "GET", path: account("/workers/subdomain") },
  { method: "PUT", path: account("/workers/subdomain") },
  { method: "GET", path: account("/workers/scripts") },
  { method: "GET", path: account(`/workers/scripts/${SCRIPT}/settings`) },
  { method: "PUT", path: account(`/workers/scripts/${SCRIPT}`) },
  // Changing a forgotten password. The body is checked too: see passwordBody.
  { method: "PUT", path: SECRETS },
  { method: "PUT", path: account(`/workers/scripts/${SCRIPT}/schedules`) },
  { method: "POST", path: account(`/workers/scripts/${SCRIPT}/subdomain`) },
  { method: "POST", path: account(`/workers/scripts/${SCRIPT}/assets-upload-session`) },
  { method: "POST", path: account("/workers/assets/upload"), query: { base64: /^true$/ } },
  { method: "GET", path: account("/d1/database"), query: { name: /^[a-z0-9-]{1,64}$/, per_page: PER_PAGE } },
  { method: "POST", path: account("/d1/database") },
  { method: "GET", path: account("/storage/kv/namespaces"), query: { per_page: PER_PAGE, page: PER_PAGE } },
  { method: "POST", path: account("/storage/kv/namespaces") },
  // The search a new install starts with. The body is checked too: see relay.
  { method: "PUT", path: SETTINGS },
  { method: "POST", path: account("/vectorize/v2/indexes") },
  { method: "GET", path: account(`/vectorize/v2/indexes/${INDEX}`) },
  { method: "GET", path: account(`/vectorize/v2/indexes/${INDEX}/info`) },
  { method: "GET", path: account(`/vectorize/v2/indexes/${INDEX}/metadata_index/list`) },
  { method: "POST", path: account(`/vectorize/v2/indexes/${INDEX}/metadata_index/create`) },
];

/** The upstream path and query for an allowed call, or null. */
export function allowedTarget(method: string, path: string, query: URLSearchParams): string | null {
  const rule = ALLOWED.find((r) => r.method === method && r.path.test(path));
  if (!rule) return null;
  const seen = new Set<string>();
  for (const [name, value] of query) {
    if (seen.has(name) || !rule.query?.[name]?.test(value)) return null;
    seen.add(name);
  }
  const search = query.toString();
  return search ? `${path}?${search}` : path;
}

function reply(status: number, body: BodyInit | null, origin: string | null, type = "application/json"): Response {
  const headers = new Headers({
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    Vary: "Origin",
  });
  if (body !== null) headers.set("Content-Type", type);
  if (origin) headers.set("Access-Control-Allow-Origin", origin);
  return new Response(body, { status, headers });
}

const refuse = (status: number, message: string, origin: string | null) =>
  reply(status, JSON.stringify({ success: false, errors: [{ code: status, message }], result: null }), origin);

async function smallJson(request: Request): Promise<Record<string, unknown> | null> {
  if (Number(request.headers.get("Content-Length") ?? 0) > MAX_SMALL_BODY) return null;
  const text = await request.text();
  if (text.length > MAX_SMALL_BODY) return null;
  try {
    const body: unknown = JSON.parse(text);
    return typeof body === "object" && body !== null ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const postForm = (url: string, fields: Record<string, string>) =>
  fetch(url, { method: "POST", redirect: "manual", body: new URLSearchParams(fields) });

/** Swaps the one-time code for an access token. The PKCE verifier proves who asked. */
async function exchange(request: Request, env: BridgeEnv, origin: string): Promise<Response> {
  const body = await smallJson(request);
  const { code, code_verifier: verifier } = body ?? {};
  if (typeof code !== "string" || !code || typeof verifier !== "string" || !/^[\w.~-]{43,128}$/.test(verifier)) {
    return refuse(400, "Bad sign-in request", origin);
  }
  const upstream = await postForm(TOKEN_URL, {
    grant_type: "authorization_code",
    code,
    code_verifier: verifier,
    client_id: env.CF_OAUTH_CLIENT_ID,
    redirect_uri: `${env.ALLOWED_ORIGIN}/oauth/callback`,
  });
  const answer = (await upstream.json().catch(() => null)) as { access_token?: unknown } | null;
  if (!upstream.ok || typeof answer?.access_token !== "string") {
    return refuse(upstream.status >= 500 ? 502 : 400, "Cloudflare did not accept the sign-in", origin);
  }
  return reply(200, JSON.stringify({ access_token: answer.access_token }), origin);
}

async function revoke(request: Request, env: BridgeEnv, origin: string): Promise<Response> {
  const body = await smallJson(request);
  if (typeof body?.token !== "string" || !body.token) return refuse(400, "Bad revoke request", origin);
  const upstream = await postForm(REVOKE_URL, { token: body.token, client_id: env.CF_OAUTH_CLIENT_ID });
  return upstream.ok ? reply(204, null, origin) : refuse(502, "Cloudflare did not confirm the revocation", origin);
}

/** The secrets call names its secret in the body, so only the password's name gets through. */
async function passwordBody(request: Request): Promise<string | null> {
  const { name, text, type } = (await smallJson(request)) ?? {};
  if (name !== "AUTH_TOKEN" || type !== "secret_text" || typeof text !== "string" || text.length < 12) return null;
  return JSON.stringify({ name, text, type });
}

async function relay(request: Request, url: URL, origin: string): Promise<Response> {
  const target = allowedTarget(request.method, url.pathname.slice("/api".length), url.searchParams);
  if (!target) return refuse(403, "Not something the installer does", origin);
  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return refuse(401, "Sign in first", origin);
  if (Number(request.headers.get("Content-Length") ?? 0) > MAX_API_BODY) return refuse(413, "Too large", origin);

  let body: BodyInit | null | undefined = request.method === "GET" ? undefined : request.body;
  if (request.method === "PUT" && SECRETS.test(target)) {
    body = await passwordBody(request);
    if (body === null) return refuse(400, "Only the simply password can be set", origin);
  }

  if (request.method === "PUT" && SETTINGS.test(target)) {
    if (Number(request.headers.get("Content-Length") ?? 0) > MAX_SMALL_BODY || (await request.text()) !== SETTINGS_BODY) {
      return refuse(400, "Only a new install's search settings can be stored", origin);
    }
    body = SETTINGS_BODY;
  }

  // Built from scratch: no cookie, address or other browser header goes along.
  const headers = new Headers({ Authorization: authorization });
  const type = request.headers.get("Content-Type");
  if (type && request.method !== "GET") headers.set("Content-Type", type);
  const upstream = await fetch(`${API}${target}`, {
    method: request.method,
    headers,
    body,
    redirect: "manual",
  });
  return reply(upstream.status, upstream.body, origin, upstream.headers.get("Content-Type") ?? "application/json");
}

export default {
  async fetch(request: Request, env: BridgeEnv): Promise<Response> {
    if (!env.ALLOWED_ORIGIN || !env.CF_OAUTH_CLIENT_ID) return refuse(503, "Not configured", null);
    // Browsers always send Origin on these cross-origin calls, so a missing one is refused too.
    const origin = request.headers.get("Origin");
    if (origin !== env.ALLOWED_ORIGIN) return refuse(403, "Wrong origin", null);

    if (request.method === "OPTIONS") {
      const ok = reply(204, null, origin);
      ok.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT");
      ok.headers.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
      ok.headers.set("Access-Control-Max-Age", "600");
      return ok;
    }

    const url = new URL(request.url);
    try {
      if (request.method === "POST" && url.pathname === "/oauth/token") return await exchange(request, env, origin);
      if (request.method === "POST" && url.pathname === "/oauth/revoke") return await revoke(request, env, origin);
      if (url.pathname.startsWith("/api/")) return await relay(request, url, origin);
      return refuse(404, "Not found", origin);
    } catch {
      // Swallowed on purpose: an uncaught error could put request details in a log.
      return refuse(502, "Could not reach Cloudflare", origin);
    }
  },
};
