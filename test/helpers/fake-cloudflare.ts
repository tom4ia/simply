/**
 * A stand-in for everything the web installer talks to: Cloudflare's sign-in
 * and API behind the real bridge code, and the simply memory it installs. Stateful, so
 * a test can count what exists afterwards. No test here reaches the network.
 */
import bridge from "../../bridge/src/index";
import { resolveConfig } from "../../src/config";
import type { WorkerBundle } from "../../installer/src/cloudflare/bundle";
import { createBackend, type BackendOptions } from "../../installer/src/cloudflare/backend";

export const SITE = "https://install.example";
export const BRIDGE = "https://bridge.example";
export const ACCOUNT = "a".repeat(32);
export const CLIENT_ID = "client-1";
const API = "https://api.cloudflare.com/client/v4";

export const BUNDLE: WorkerBundle = {
  manifest: {
    scriptName: "mempal",
    compatibilityDate: "2026-06-17",
    compatibilityFlags: ["nodejs_compat"],
    vars: { VECTORIZE_GRACE_MS: "300000" },
    cron: ["0 1 * * *", "30 * * * *"],
    d1Binding: "DB",
    d1Name: "mempal-db",
    vectorizeBinding: "VECTORIZE",
    vectorizeName: "mempal-vectors",
    vectorizeDimensions: 384,
    vectorizeMetric: "cosine",
    kvBinding: "OAUTH_KV",
    aiBinding: "AI",
    rateLimits: [{ name: "AUTH_RATE_LIMITER", namespace_id: "4250001", simple: { limit: 30, period: 60 } }],
  },
  assets: [{ path: "/index.html", hash: "0".repeat(32), size: 5, mime: "text/html; charset=utf-8", base64: "aGVsbG8=" }],
  code: "export default {}",
};

interface Upstream {
  method: string;
  url: string;
  headers: Headers;
}

export class FakeCloudflare {
  accounts = [{ id: ACCOUNT, name: "Acme Corp's Account" }];
  subdomain: string | null = null;
  d1: { uuid: string; name: string }[] = [];
  kv: { id: string; title: string }[] = [];
  /** Values written through Cloudflare's API, by "namespace/key". */
  kvValues = new Map<string, string>();
  vectorize: string[] = [];
  dimensions = new Map<string, number>();
  metadataIndexes: string[] = [];
  scripts = new Map<string, { bindings: Record<string, unknown>[] }>();
  cron: string[] = [];
  live = false;
  teamMode = "auto";
  memories: string[] = [];
  tokens = new Set<string>();
  revoked: string[] = [];
  /** Calls that reached Cloudflare, and calls the page made to the simply memory itself. */
  upstream: Upstream[] = [];
  mempalCalls: string[] = [];
  /** Return a Response to answer a Cloudflare call instead of the fake. */
  intercept: (method: string, path: string) => Response | "lost" | undefined = () => undefined;
  /** How many times the new simply memory refuses its password before it settles. */
  settling = 0;
  private issued = 0;

  private cloudflare = async (request: Request): Promise<Response> => {
    this.upstream.push({ method: request.method, url: request.url, headers: request.headers });
    const url = new URL(request.url);
    if (url.href === "https://dash.cloudflare.com/oauth2/token") {
      const form = new URLSearchParams(await request.text());
      if (form.get("code") !== "good-code" || form.get("client_id") !== CLIENT_ID) {
        return Response.json({ error: "invalid_grant" }, { status: 400 });
      }
      const token = `token-${++this.issued}`;
      this.tokens.add(token);
      return Response.json({ access_token: token, refresh_token: "must-not-reach-the-page", expires_in: 3600 });
    }
    if (url.href === "https://dash.cloudflare.com/oauth2/revoke") {
      const token = new URLSearchParams(await request.text()).get("token")!;
      this.tokens.delete(token);
      this.revoked.push(token);
      return new Response(null, { status: 200 });
    }
    if (!url.href.startsWith(`${API}/`)) throw new Error(`unexpected upstream ${url.href}`);

    const path = url.pathname.slice("/client/v4".length);
    const bearer = request.headers.get("Authorization")!.slice("Bearer ".length);
    const isUpload = path.endsWith("/workers/assets/upload");
    if (isUpload ? bearer !== "session-jwt" : !this.tokens.has(bearer)) {
      return Response.json({ success: false, errors: [{ code: 10000, message: "Authentication error" }] }, { status: 401 });
    }
    const override = this.intercept(request.method, path);
    if (override instanceof Response) return override;
    const answer = await this.answer(request, path);
    // The call happened, but its answer never came back.
    if (override === "lost") return Response.json({ success: false, errors: [{ code: 1, message: "lost" }] }, { status: 502 });
    return answer;
  };

  private async answer(request: Request, path: string): Promise<Response> {
    const ok = (result: unknown) => Response.json({ success: true, errors: [], result });
    const fail = (message: string, status = 400) =>
      Response.json({ success: false, errors: [{ code: 7000, message }], result: null }, { status });
    if (path === "/accounts") return ok(this.accounts);
    const rest = path.replace(`/accounts/${ACCOUNT}`, "");
    const body = async () => (await request.json()) as Record<string, any>;
    const value = /^\/storage\/kv\/namespaces\/([^/]+)\/values\/(.+)$/.exec(rest);
    if (value && request.method === "PUT") {
      if (!this.kv.some((n) => n.id === value[1])) return fail("namespace not found", 404);
      this.kvValues.set(`${value[1]}/${value[2]}`, await request.text());
      return ok(null);
    }
    const script = /^\/workers\/scripts\/([^/]+)/.exec(rest)?.[1] ?? "";
    // One set of routes for every Worker name; `script` says which one was asked for.
    switch (`${request.method} ${rest.replace(/^(\/workers\/scripts\/)[^/]+/, "$1:script")}`) {
      case "GET /workers/subdomain":
        return this.subdomain ? ok({ subdomain: this.subdomain }) : fail("no subdomain", 404);
      case "PUT /workers/subdomain":
        this.subdomain = (await body()).subdomain;
        return ok({ subdomain: this.subdomain });
      case "GET /workers/scripts":
        return ok([...this.scripts.keys()].map((id) => ({ id })));
      case "GET /workers/scripts/:script/settings":
        return this.scripts.has(script) ? ok(this.scripts.get(script)) : fail("no such Worker", 404);
      case "GET /d1/database":
        return ok(this.d1);
      case "POST /d1/database": {
        const { name } = await body();
        if (this.d1.some((d) => d.name === name)) return fail("database already exists");
        this.d1.push({ uuid: `d1-${this.d1.length}`, name });
        return ok(this.d1.at(-1));
      }
      case "GET /storage/kv/namespaces":
        return ok(this.kv);
      case "POST /storage/kv/namespaces": {
        const { title } = await body();
        if (this.kv.some((n) => n.title === title)) return fail("namespace already exists");
        this.kv.push({ id: String(this.kv.length).padStart(32, "0"), title });
        return ok(this.kv.at(-1));
      }
      case "GET /vectorize/v2/indexes/mempal-vectors":
        return this.vectorize.includes("mempal-vectors") ? ok({ name: "mempal-vectors", config: { dimensions: this.dimensions.get("mempal-vectors") } }) : fail("not found", 404);
      case "POST /vectorize/v2/indexes": {
        const { name, config } = await body();
        if (this.vectorize.includes(name)) return fail("index already exists");
        this.dimensions.set(name, config.dimensions);
        this.vectorize.push(name);
        return ok({ name });
      }
      case "GET /vectorize/v2/indexes/mempal-vectors/info":
        return ok({ vectorCount: 0 });
      case "GET /vectorize/v2/indexes/mempal-vectors/metadata_index/list":
        return ok({ metadataIndexes: this.metadataIndexes.map((propertyName) => ({ propertyName })) });
      case "POST /vectorize/v2/indexes/mempal-vectors/metadata_index/create":
        this.metadataIndexes.push((await body()).propertyName);
        return ok({ mutationId: "m" });
      case "POST /workers/scripts/:script/assets-upload-session":
        // No `success` field: this endpoint really leaves it out.
        return Response.json({ result: { jwt: "session-jwt", buckets: [["0".repeat(32)]] } });
      case "POST /workers/assets/upload": {
        const form = await request.formData();
        const file = form.get("0".repeat(32)) as unknown as Blob;
        return (await file.text()) === "aGVsbG8=" ? Response.json({ result: { jwt: "done-jwt" } }) : fail("bad asset");
      }
      case "PUT /workers/scripts/:script": {
        const form = await request.formData();
        const metadata = JSON.parse(await (form.get("metadata") as unknown as Blob).text());
        const code = form.get("worker.js") as unknown as File;
        if (metadata.assets.jwt !== "done-jwt" || metadata.main_module !== code.name) return fail("bad deploy");
        if (code.type !== "application/javascript+module") return fail("not a module");
        this.scripts.set(script, metadata);
        return ok({});
      }
      case "PUT /workers/scripts/:script/secrets": {
        const { name, text, type } = await body();
        const bindings = this.scripts.get(script)!.bindings.filter((b) => b.name !== name);
        this.scripts.set(script, { ...this.scripts.get(script), bindings: [...bindings, { type, name, text }] });
        return ok({ name, type });
      }
      case "PUT /workers/scripts/:script/schedules":
        this.cron = ((await request.json()) as { cron: string }[]).map((c) => c.cron);
        return ok({});
      case "POST /workers/scripts/:script/subdomain":
        this.live = (await body()).enabled;
        return ok({});
    }
    return fail(`no route for ${request.method} ${rest}`, 404);
  }

  /** The simply memory in the account, under whichever name it has. */
  private get installed() {
    return [...this.scripts.values()].find((s) => s.bindings.some((b) => b.name === "AUTH_TOKEN"));
  }

  get password(): string | undefined {
    return this.installed?.bindings.find((b) => b.name === "AUTH_TOKEN")?.text as string | undefined;
  }

  private get boundKv(): unknown {
    return this.installed?.bindings.find((b) => b.type === "kv_namespace")?.namespace_id;
  }

  private async mempal(request: Request): Promise<Response> {
    const { pathname, hostname } = new URL(request.url);
    this.mempalCalls.push(`${request.method} ${pathname}`);
    if (!this.live || !this.scripts.has(hostname.split(".")[0])) throw new TypeError("no such host");
    const token = request.headers.get("Authorization");
    if (this.settling > 0 || token !== `Bearer ${this.password}`) {
      this.settling--;
      return Response.json({ ok: false }, { status: 401 });
    }
    if (pathname === "/health") return Response.json({ ok: true, vectorize: { ok: true }, team: this.teamMode === "on" });
    if (pathname === "/capture") {
      this.memories.push(((await request.json()) as { content: string }).content);
      return Response.json({ ok: true });
    }
    if (pathname === "/config" && request.method === "GET") {
      // The real Worker's own reading of what is stored.
      const env = { OAUTH_KV: { get: async (key: string) => this.kvValues.get(`${this.boundKv}/${key}`) ?? null } };
      return Response.json({ ok: true, config: await resolveConfig(env as never) });
    }
    if (pathname === "/config" && request.method === "PATCH") {
      this.teamMode = ((await request.json()) as { TEAM_MODE: string }).TEAM_MODE;
      return Response.json({ ok: true });
    }
    return new Response("Not found", { status: 404 });
  }

  /** The bridge, with this fake in place of the internet. */
  async throughBridge(request: Request, env = { ALLOWED_ORIGIN: SITE, CF_OAUTH_CLIENT_ID: CLIENT_ID }): Promise<Response> {
    const real = globalThis.fetch;
    globalThis.fetch = ((url: string, init: RequestInit) =>
      this.cloudflare(new Request(url, { ...init, ...(init.body ? { duplex: "half" } : {}) } as RequestInit))) as typeof fetch;
    try {
      return await bridge.fetch(request, env);
    } finally {
      globalThis.fetch = real;
    }
  }

  /** What the installer page sees as `fetch`. */
  pageFetch = (async (url: string, init: RequestInit = {}) => {
    const request = new Request(url, init);
    if (!url.startsWith(BRIDGE)) return this.mempal(request);
    request.headers.set("Origin", SITE);
    return this.throughBridge(request);
  }) as unknown as typeof fetch;

  backend(options: Partial<Pick<BackendOptions, "authorize" | "storage">> = {}) {
    return createBackend({
      bridge: BRIDGE,
      authorize: options.authorize ?? (async () => ({ code: "good-code", verifier: "v".repeat(43) })),
      loadBundle: async () => BUNDLE,
      fetch: this.pageFetch,
      sleep: async () => undefined,
      storage: options.storage,
    });
  }
}
