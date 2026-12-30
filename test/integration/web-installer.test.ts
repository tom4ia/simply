/**
 * The web installer end to end against a fake Cloudflare: the real page code,
 * through the real bridge code. Nothing here has touched a real account.
 */
import { describe, it, expect, beforeEach } from "vitest";
import { DEFAULTS, resolveConfig } from "../../src/config";
import { ACCOUNT, BRIDGE, FakeCloudflare } from "../helpers/fake-cloudflare";

const PASSWORD = "a long enough password";
let cf: FakeCloudflare;
let steps: string[];

beforeEach(() => {
  cf = new FakeCloudflare();
  steps = [];
});

const install = (backend: ReturnType<FakeCloudflare["backend"]>, teamMode = false) =>
  backend.provision({ accountId: ACCOUNT, teamMode, password: PASSWORD }, (s) => steps.push(`${s.step}:${s.status}`));

const counts = () => ({ d1: cf.d1.length, kv: cf.kv.length, vectorize: cf.vectorize.length, scripts: cf.scripts.size });
const ONE_OF_EACH = { d1: 1, kv: 1, vectorize: 1, scripts: 1 };

describe("installing for one person", () => {
  it("creates one of everything, checks it works, and gives the access back", async () => {
    const backend = cf.backend();
    expect(await backend.signIn()).toEqual(cf.accounts);
    const details = await install(backend);

    expect(details).toEqual({
      workerUrl: "https://simply.acme-corp-s-account.workers.dev",
      mcpUrl: "https://simply.acme-corp-s-account.workers.dev/mcp",
      teamMode: false,
    });
    expect(counts()).toEqual(ONE_OF_EACH);
    expect(cf.metadataIndexes).toEqual(["workspace_id"]);
    expect(cf.cron).toEqual(["0 1 * * *", "30 * * * *"]);
    expect(cf.password).toBe(PASSWORD);
    expect(cf.memories).toEqual(["simply setup complete"]);
    expect(cf.teamMode).toBe("auto");
    expect(steps).toEqual(["space", "memory", "recall", "finish"].flatMap((s) => [`${s}:running`, `${s}:done`]));
    expect(cf.revoked).toEqual(["token-1"]);
    expect(cf.tokens.size).toBe(0);
    expect(backend.dashboardUrl()).toBe(details.workerUrl);
  });

  it("binds what it created", async () => {
    const backend = cf.backend();
    await backend.signIn();
    await install(backend);
    expect(cf.scripts.get("simply")!.bindings).toEqual([
      { type: "d1", name: "DB", database_id: "d1-0" },
      { type: "vectorize", name: "VECTORIZE", index_name: "mempal-vectors" },
      { type: "kv_namespace", name: "OAUTH_KV", namespace_id: "0".repeat(32) },
      { type: "ai", name: "AI" },
      { type: "secret_text", name: "AUTH_TOKEN", text: PASSWORD },
      { type: "plain_text", name: "VECTORIZE_GRACE_MS", text: "300000" },
      { type: "ratelimit", name: "AUTH_RATE_LIMITER", namespace_id: "4250001", simple: { limit: 30, period: 60 } },
    ]);
  });

  it("waits while the new address still refuses the password", async () => {
    cf.settling = 5;
    const backend = cf.backend();
    await backend.signIn();
    await expect(install(backend)).resolves.toBeTruthy();
  });

  it("never sends anything about the simply memory's content through the bridge", async () => {
    const backend = cf.backend();
    await backend.signIn();
    await install(backend, true);
    expect(cf.mempalCalls).toEqual(["GET /health", "GET /config", "POST /capture", "PATCH /config"]);
    expect(cf.upstream.every((u) => /^https:\/\/(api|dash)\.cloudflare\.com\//.test(u.url))).toBe(true);
  });
});

describe("the search model", () => {
  const refuseAt = (method: string, end: string) => {
    cf.intercept = (m, p) =>
      m === method && p.endsWith(end)
        ? Response.json({ success: false, errors: [{ code: 1, message: "Not now" }] }, { status: 400 })
        : undefined;
  };
  const settingsKey = `${"0".repeat(32)}/config:overrides`;
  const settingsOf = (stored: string | null) =>
    resolveConfig({ OAUTH_KV: { get: async () => stored } } as never);

  it("is multilingual in a new install, with an index of its size", async () => {
    const backend = cf.backend();
    await backend.signIn();
    await install(backend);
    expect(cf.dimensions.get("mempal-vectors")).toBe(1024);
    expect(await settingsOf(cf.kvValues.get(settingsKey)!)).toEqual({
      ...DEFAULTS,
      EMBEDDING_MODEL: "@cf/baai/bge-m3",
      EMBEDDING_DIM: 1024,
      STANDING_THRESHOLD: 0.65,
    });
  });

  it("is stored before the Worker exists and confirmed before anything is saved", async () => {
    const backend = cf.backend();
    await backend.signIn();
    await install(backend);
    const puts = cf.upstream.filter((u) => u.method === "PUT").map((u) => u.url);
    expect(puts.findIndex((u) => u.endsWith("/values/config:overrides"))).toBeGreaterThan(-1);
    expect(puts.findIndex((u) => u.endsWith("/values/config:overrides"))).toBeLessThan(
      puts.findIndex((u) => u.endsWith("/workers/scripts/simply")),
    );
    expect(cf.mempalCalls.indexOf("GET /config")).toBeLessThan(cf.mempalCalls.indexOf("POST /capture"));
  });

  it("creates no Worker when it could not be stored, and a retry finishes", async () => {
    const backend = cf.backend();
    await backend.signIn();
    refuseAt("PUT", "/values/config:overrides");
    await expect(install(backend)).rejects.toMatchObject({ kind: "provisioningFailed" });
    expect(cf.scripts.size).toBe(0);
    cf.intercept = () => undefined;
    await backend.signIn();
    await install(backend);
    expect(counts()).toEqual(ONE_OF_EACH);
    expect(cf.kvValues.has(settingsKey)).toBe(true);
  });

  it("saves nothing while the new install still answers with the other model", async () => {
    const backend = cf.backend();
    await backend.signIn();
    cf.intercept = (m, p) =>
      m === "PUT" && p.endsWith("/values/config:overrides") ? Response.json({ success: true, result: null }) : undefined;
    await expect(install(backend)).rejects.toMatchObject({ kind: "provisioningFailed" });
    expect(cf.memories).toEqual([]);
  });

  it("stays the English one in a setup that was left unfinished with the smaller index", async () => {
    const backend = cf.backend();
    await backend.signIn();
    refuseAt("POST", "/assets-upload-session");
    await expect(install(backend)).rejects.toMatchObject({ kind: "provisioningFailed" });
    // As the installer left it before the multilingual model.
    cf.dimensions.set("mempal-vectors", 384);
    cf.kvValues.clear();
    cf.intercept = () => undefined;
    await backend.signIn();
    await install(backend);
    expect(cf.kvValues.size).toBe(0);
    expect(cf.memories).toEqual(["simply setup complete"]);
  });

  it("does not change for an install that exists", async () => {
    // Nothing stored: the model, size and threshold every earlier install runs on.
    expect(await settingsOf(null)).toMatchObject({
      EMBEDDING_MODEL: "@cf/baai/bge-small-en-v1.5",
      EMBEDDING_DIM: 384,
      STANDING_THRESHOLD: 0.67,
    });

    cf.subdomain = "acme";
    cf.live = true;
    cf.d1.push({ uuid: "d1-0", name: "mempal-db" });
    cf.kv.push({ id: "0".repeat(32), title: "mempal-oauth" });
    cf.vectorize.push("mempal-vectors");
    cf.dimensions.set("mempal-vectors", 384);
    cf.scripts.set("mempal", {
      bindings: [
        { type: "d1", name: "DB", database_id: "d1-0" },
        { type: "vectorize", name: "VECTORIZE", index_name: "mempal-vectors" },
        { type: "kv_namespace", name: "OAUTH_KV", namespace_id: "0".repeat(32) },
        { type: "secret_text", name: "AUTH_TOKEN", text: PASSWORD },
      ],
    });
    const url = "https://mempal.acme.workers.dev";
    let backend = cf.backend();
    await backend.signIn();
    await expect(install(backend)).rejects.toMatchObject({ kind: "existingBrainFound", url });
    await cf.backend().connectExisting(url, PASSWORD);
    backend = cf.backend();
    await backend.signIn();
    await backend.resetPassword(url, "a brand new password", () => undefined);

    const written = cf.upstream.filter((u) => u.method !== "GET" && u.url.includes("/client/v4/"));
    expect(written.map((u) => u.url.split(ACCOUNT)[1])).toEqual(["/workers/scripts/mempal/secrets"]);
    expect(cf.kvValues.size).toBe(0);
    expect(cf.dimensions.get("mempal-vectors")).toBe(384);
  });
});

describe("installing for a team", () => {
  it("is the same install with team mode on", async () => {
    const backend = cf.backend();
    await backend.signIn();
    expect((await install(backend, true)).teamMode).toBe(true);
    expect(counts()).toEqual(ONE_OF_EACH);
    expect(cf.teamMode).toBe("on");
    expect(cf.revoked).toEqual(["token-1"]);
  });

  it("can be turned on for a simply memory that was just connected", async () => {
    const owner = cf.backend();
    await owner.signIn();
    const { workerUrl } = await install(owner);
    const backend = cf.backend();
    await backend.connectExisting(`${workerUrl}/mcp`, PASSWORD);
    await backend.setTeamMode(true);
    expect(cf.teamMode).toBe("on");
  });

  it("says so when it could not be turned on", async () => {
    await expect(cf.backend().setTeamMode(true)).rejects.toMatch(/couldn't turn on team mode/);
  });
});

describe("when sign-in does not work out", () => {
  it("creates nothing after a refused consent", async () => {
    const backend = cf.backend({ authorize: () => Promise.reject("Cloudflare sign-in was not completed.") });
    await expect(backend.signIn()).rejects.toMatch(/not completed/);
    await expect(install(backend)).rejects.toMatch(/sign in to Cloudflare first/);
    expect(cf.upstream).toEqual([]);
  });

  it("explains a code Cloudflare will not accept", async () => {
    const backend = cf.backend({ authorize: async () => ({ code: "stale", verifier: "v".repeat(43) }) });
    await expect(backend.signIn()).rejects.toMatch(/Try signing in again/);
  });

  it("gives the access back when the login has no account", async () => {
    cf.accounts = [];
    await expect(cf.backend().signIn()).rejects.toMatch(/does not have an account/);
    expect(cf.revoked).toEqual(["token-1"]);
  });

  it("asks for a new sign-in when the access ran out, then finishes without duplicates", async () => {
    const backend = cf.backend();
    await backend.signIn();
    cf.intercept = (method, path) => {
      if (method === "POST" && path.endsWith("/kv/namespaces")) cf.tokens.clear();
      return method === "POST" && path.endsWith("/kv/namespaces")
        ? Response.json({ success: false, errors: [{ code: 10000, message: "expired" }] }, { status: 401 })
        : undefined;
    };
    await expect(install(backend)).rejects.toBe("Your Cloudflare sign-in expired. Please sign in again.");
    expect(steps.at(-1)).toBe("memory:error");
    cf.intercept = () => undefined;
    await backend.signIn();
    await install(backend);
    expect(counts()).toEqual(ONE_OF_EACH);
  });
});

describe("when an install stops halfway", () => {
  const POINTS: [string, string, string][] = [
    ["the database", "POST", "/d1/database"],
    ["the key-value store", "POST", "/storage/kv/namespaces"],
    ["the search index", "POST", "/vectorize/v2/indexes"],
    ["the search filter", "POST", "/metadata_index/create"],
    ["the dashboard files", "POST", "/assets-upload-session"],
    ["the Worker", "PUT", "/workers/scripts/simply"],
  ];

  for (const [what, method, end] of POINTS) {
    it(`continues after a failure at ${what}, with one of everything`, async () => {
      const backend = cf.backend();
      await backend.signIn();
      cf.intercept = (m, p) =>
        m === method && p.endsWith(end)
          ? Response.json({ success: false, errors: [{ code: 1, message: "Verify your email first" }] }, { status: 400 })
          : undefined;
      await expect(install(backend)).rejects.toMatchObject({
        kind: "provisioningFailed",
        message: expect.stringContaining('Cloudflare said: "Verify your email first"'),
      });
      expect(cf.revoked).toEqual(["token-1"]);

      cf.intercept = () => undefined;
      await backend.signIn();
      await install(backend);
      expect(counts()).toEqual(ONE_OF_EACH);
      expect(cf.metadataIndexes).toEqual(["workspace_id"]);
      expect(cf.revoked).toEqual(["token-1", "token-2"]);
    });
  }

  // A refresh loses everything but the browser's storage.
  const browserStorage = () => {
    const items = new Map<string, string>();
    return {
      items,
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => void items.set(key, value),
      removeItem: (key: string) => void items.delete(key),
    };
  };
  const LATER: typeof POINTS = [
    ...POINTS,
    ["the schedule", "PUT", "/schedules"],
    ["the web address", "POST", "/workers/scripts/simply/subdomain"],
  ];

  for (const [what, method, end] of LATER) {
    it(`continues after a failure at ${what} and a refresh`, async () => {
      const storage = browserStorage();
      const before = cf.backend({ storage });
      await before.signIn();
      cf.intercept = (m, p) =>
        m === method && p.endsWith(end)
          ? Response.json({ success: false, errors: [{ code: 1, message: "Not now" }] }, { status: 400 })
          : undefined;
      await expect(install(before)).rejects.toMatchObject({ kind: "provisioningFailed" });
      expect([...storage.items.values()].join()).not.toMatch(/token|password/i);

      cf.intercept = () => undefined;
      const after = cf.backend({ storage });
      await after.signIn();
      await install(after);
      expect(counts()).toEqual(ONE_OF_EACH);
      expect(cf.live).toBe(true);
      expect(storage.items.size).toBe(0);
    });
  }

  it("never replaces a simply memory that could already be opened", async () => {
    const storage = browserStorage();
    const before = cf.backend({ storage });
    await before.signIn();
    cf.settling = 1000;
    await expect(install(before)).rejects.toMatchObject({ kind: "provisioningFailed" });
    cf.settling = 0;
    const after = cf.backend({ storage });
    await after.signIn();
    await expect(install(after)).rejects.toMatchObject({ kind: "existingBrainFound" });
  });

  it("does not take a different database for its own", async () => {
    const storage = browserStorage();
    storage.setItem(`simply-unfinished-setup:${ACCOUNT}`, JSON.stringify({ d1: "ours" }));
    cf.d1.push({ uuid: "theirs", name: "mempal-db" });
    const backend = cf.backend({ storage });
    await backend.signIn();
    await expect(install(backend)).rejects.toMatchObject({ resourceKind: "memoryStorage" });
  });

  it("recognises its own database when only the answer was lost", async () => {
    const backend = cf.backend();
    await backend.signIn();
    cf.intercept = (m, p) => (m === "POST" && p.endsWith("/d1/database") ? "lost" : undefined);
    await install(backend);
    expect(counts()).toEqual(ONE_OF_EACH);
  });

  it("offers to connect when the Worker was already up", async () => {
    const backend = cf.backend();
    await backend.signIn();
    cf.settling = 1000;
    await expect(install(backend)).rejects.toMatchObject({ kind: "provisioningFailed" });
    cf.settling = 0;
    await backend.signIn();
    await expect(install(backend)).rejects.toMatchObject({
      kind: "existingBrainFound",
      url: "https://simply.acme-corp-s-account.workers.dev",
    });
    expect(counts()).toEqual(ONE_OF_EACH);
  });
});

describe("an account that is not empty", () => {
  const writes = () => cf.upstream.filter((u) => u.method !== "GET" && u.url.includes("/client/v4/"));

  it("changes nothing when it already has a simply memory, and finds it", async () => {
    const first = cf.backend();
    await first.signIn();
    const { workerUrl } = await install(first);
    cf.upstream = [];

    const second = cf.backend();
    await second.signIn();
    await expect(install(second)).rejects.toMatchObject({ kind: "existingBrainFound", url: workerUrl });
    expect(writes()).toEqual([]);
    expect(cf.tokens.size).toBe(0);

    const third = cf.backend();
    await third.signIn();
    expect(await third.discover(ACCOUNT)).toEqual([{ name: "simply", url: workerUrl }]);
    expect(cf.tokens.size).toBe(0);
  });

  it("never takes over a Worker or a database it did not create", async () => {
    cf.scripts.set("simply", { bindings: [{ type: "kv_namespace", name: "X" }] });
    let backend = cf.backend();
    await backend.signIn();
    await expect(install(backend)).rejects.toMatchObject({ kind: "resourceNameConflict", resourceKind: "webApp" });

    cf.scripts.clear();
    cf.d1.push({ uuid: "theirs", name: "mempal-db" });
    backend = cf.backend();
    await backend.signIn();
    await expect(install(backend)).rejects.toMatchObject({ resourceKind: "memoryStorage" });
    expect(writes()).toEqual([]);
  });
});

describe("connecting a simply memory that exists", () => {
  it("explains each way it can go wrong", async () => {
    const owner = cf.backend();
    await owner.signIn();
    const { workerUrl } = await install(owner);
    const backend = cf.backend();
    await expect(backend.connectExisting(workerUrl, "wrong")).rejects.toMatchObject({ errorKey: "ErrorWrongPassword" });
    await expect(backend.connectExisting(workerUrl, " ")).rejects.toMatchObject({ errorKey: "ErrorEmptyPassword" });
    await expect(backend.connectExisting("http://x.workers.dev", "p")).rejects.toMatch(/starts with http/);
    await expect(backend.connectExisting("mailto:a@b.c", "p")).rejects.toMatch(/complete web address/);
    cf.live = false;
    await expect(backend.connectExisting(workerUrl, PASSWORD)).rejects.toMatch(/couldn't reach/);
  });
});

describe("a forgotten password", () => {
  const NEW = "a brand new password";
  let url: string;

  beforeEach(async () => {
    const owner = cf.backend();
    await owner.signIn();
    url = (await install(owner)).workerUrl;
    cf.upstream = [];
    cf.mempalCalls = [];
    cf.revoked = [];
    steps = [];
  });

  const reset = async (address = url, password = NEW, backend = cf.backend()) => {
    await backend.signIn();
    await backend.resetPassword(address, password, (s) => steps.push(`${s.step}:${s.status}`));
    return backend;
  };
  const writes = () => cf.upstream.filter((u) => u.method !== "GET" && u.url.includes("/client/v4/"));
  const failSecret = (answer: () => Response | "lost") => {
    cf.intercept = (method, path) => (method === "PUT" && path.endsWith("/secrets") ? answer() : undefined);
  };
  const refusal = (status: number, message = "no") =>
    Response.json({ success: false, errors: [{ code: 1, message }] }, { status });

  it("is replaced in place, with one write, and leaves everything else alone", async () => {
    const before = cf.scripts.get("simply")!.bindings.filter((b) => b.name !== "AUTH_TOKEN");
    const backend = await reset(url, `  ${NEW} `);

    expect(cf.password).toBe(NEW);
    expect(writes().map((u) => [u.method, new URL(u.url).pathname.split(ACCOUNT)[1]])).toEqual([
      ["PUT", "/workers/scripts/simply/secrets"],
    ]);
    expect(cf.scripts.get("simply")!.bindings.filter((b) => b.name !== "AUTH_TOKEN")).toEqual(before);
    expect(cf.memories).toEqual(["simply setup complete"]);
    expect(cf.mempalCalls).toEqual(["GET /health"]);
    expect(steps).toEqual(["secret:running", "secret:done", "confirm:running", "confirm:done"]);
    expect(cf.revoked).toEqual(["token-2"]);
    expect(backend.connection()).toEqual({ workerUrl: url, mcpUrl: `${url}/mcp`, teamMode: false });
    await expect(cf.backend().connectExisting(url, PASSWORD)).rejects.toMatchObject({ errorKey: "ErrorWrongPassword" });
  });

  it("never puts the password in an address", async () => {
    await reset(url, "recognisable-secret");
    expect(cf.upstream.map((u) => u.url).join()).not.toContain("recognisable");
    expect(cf.mempalCalls.join()).not.toContain("recognisable");
  });

  it("waits while the old password is still in force", async () => {
    cf.settling = 5;
    await reset();
    expect(cf.mempalCalls).toHaveLength(6);
  });

  it("says it may already be in use when the simply memory never accepts it, and can be checked later", async () => {
    cf.settling = 1000;
    await expect(reset()).rejects.toMatchObject({ stage: "unconfirmed" });
    expect(steps.at(-1)).toBe("confirm:error");
    expect(cf.revoked).toEqual(["token-2"]);
    await expect(cf.backend().connectExisting(url, NEW)).rejects.toMatchObject({ errorKey: "ErrorWrongPassword" });
    cf.settling = 0;
    await expect(cf.backend().connectExisting(url, NEW)).resolves.toBeTruthy();
  });

  it("refuses a short password before calling Cloudflare", async () => {
    const backend = cf.backend();
    await backend.signIn();
    cf.upstream = [];
    await expect(backend.resetPassword(url, "  elevenchars  ", () => undefined)).rejects.toEqual({
      stage: "notSent",
      detail: "Use at least 12 characters.",
    });
    expect(cf.upstream).toEqual([]);
  });

  it("changes nothing without a sign-in", async () => {
    await expect(cf.backend().resetPassword(url, NEW, () => undefined)).rejects.toMatchObject({ stage: "notSent" });
    const denied = cf.backend({ authorize: () => Promise.reject("Cloudflare sign-in was not completed. Try again.") });
    await expect(reset(url, NEW, denied)).rejects.toMatch(/not completed/);
    expect(writes()).toEqual([]);
  });

  it("changes nothing when Cloudflare denies the write", async () => {
    for (const status of [401, 403]) {
      failSecret(() => refusal(status));
      await expect(reset()).rejects.toMatchObject({ stage: "notSent", detail: expect.stringMatching(/did not allow/) });
    }
    expect(cf.password).toBe(PASSWORD);
    expect(steps.at(-1)).toBe("secret:error");
    expect(cf.tokens.size).toBe(0);
  });

  it("repeats Cloudflare's reason when it rejects the write", async () => {
    failSecret(() => refusal(400, "Not deployed"));
    await expect(reset()).rejects.toEqual({ stage: "notSent", detail: 'Cloudflare said: "Not deployed"' });
    expect(cf.password).toBe(PASSWORD);
  });

  it("does not claim the old password still works when the answer was lost", async () => {
    failSecret(() => "lost");
    await expect(reset()).rejects.toMatchObject({ stage: "unconfirmed" });
    expect(cf.password).toBe(NEW);

    // Lost first, refused on the retry: the first may still have landed.
    let calls = 0;
    failSecret(() => (++calls === 1 ? "lost" : refusal(401)));
    await expect(reset()).rejects.toMatchObject({ stage: "unconfirmed" });
  });

  it("knows nothing was sent when the lookup before it failed", async () => {
    cf.intercept = (_method, path) => (path.endsWith("/workers/scripts") ? refusal(500) : undefined);
    await expect(reset()).rejects.toMatchObject({ stage: "notSent" });
    expect(writes()).toEqual([]);
  });

  it("only touches the simply memory at that address, in whichever account holds it", async () => {
    cf.accounts = [{ id: "b".repeat(32), name: "Empty" }, ...cf.accounts];
    await reset();
    expect(cf.password).toBe(NEW);
    cf.upstream = [];

    await expect(reset("https://simply.someone-else.workers.dev")).rejects.toMatchObject({
      stage: "notSent",
      detail: expect.stringMatching(/didn't find this simply memory/),
    });
    await expect(reset("https://memory.example.com")).rejects.toMatchObject({ stage: "notSent" });
    cf.scripts.set("simply", { bindings: [{ type: "kv_namespace", name: "X" }] });
    await expect(reset()).rejects.toMatchObject({ detail: expect.stringMatching(/didn't find this simply memory/) });
    expect(writes()).toEqual([]);
  });

  it("explains the manual way for an address it cannot reach", () => {
    const { resettableAddress } = cf.backend();
    expect(resettableAddress("simply.acme.workers.dev/mcp")).toBe("https://simply.acme.workers.dev");
    expect(resettableAddress("mempal.acme.workers.dev/mcp")).toBe("https://mempal.acme.workers.dev");
    for (const other of ["https://memory.example.com", "https://other.acme.workers.dev", "https://simply.workers.dev", "https://simply2.acme.workers.dev", "https://xsimply.acme.workers.dev"]) {
      expect(() => resettableAddress(other), other).toThrow(/Cloudflare dashboard/);
    }
    expect(() => resettableAddress("")).toThrow(/complete web address/);
  });
});

describe("an account from before the rename to simply", () => {
  const KV = "0".repeat(32);
  const url = "https://mempal.acme.workers.dev";
  const writes = () =>
    cf.upstream.filter((u) => u.method !== "GET" && u.url.includes("/client/v4/")).map((u) => u.url.split(ACCOUNT)[1]);
  const saved = (record: object) => {
    const items = new Map([[`simply-unfinished-setup:${ACCOUNT}`, JSON.stringify(record)]]);
    return {
      items,
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => void items.set(key, value),
      removeItem: (key: string) => void items.delete(key),
    };
  };
  const worker = () => ({
    bindings: [
      { type: "d1", name: "DB", database_id: "d1-0" },
      { type: "vectorize", name: "VECTORIZE", index_name: "mempal-vectors" },
      { type: "kv_namespace", name: "OAUTH_KV", namespace_id: KV },
      { type: "secret_text", name: "AUTH_TOKEN", text: PASSWORD },
    ],
  });
  const UNRELATED = { bindings: [{ type: "kv_namespace", name: "X" }] };

  beforeEach(() => {
    cf.subdomain = "acme";
    cf.d1.push({ uuid: "d1-0", name: "mempal-db" });
    cf.kv.push({ id: KV, title: "mempal-oauth" });
    cf.vectorize.push("mempal-vectors");
    cf.dimensions.set("mempal-vectors", 1024);
  });

  it("finds its mempal Worker and creates nothing beside it", async () => {
    cf.scripts.set("mempal", worker());
    cf.live = true;
    let backend = cf.backend();
    await backend.signIn();
    await expect(install(backend)).rejects.toMatchObject({ kind: "existingBrainFound", url });
    backend = cf.backend();
    await backend.signIn();
    expect(await backend.discover(ACCOUNT)).toEqual([{ name: "mempal", url }]);
    expect(writes()).toEqual([]);
    expect([...cf.scripts.keys()]).toEqual(["mempal"]);
  });

  it("resets the password of the mempal Worker, also next to an unrelated one called simply", async () => {
    cf.scripts.set("simply", UNRELATED);
    cf.scripts.set("mempal", worker());
    cf.live = true;
    const backend = cf.backend();
    await backend.signIn();
    await expect(install(backend)).rejects.toMatchObject({ kind: "existingBrainFound", url });
    await backend.signIn();
    await backend.resetPassword(url, "a brand new password", () => undefined);
    expect(cf.password).toBe("a brand new password");
    expect(writes()).toEqual(["/workers/scripts/mempal/secrets"]);
    expect(cf.scripts.get("simply")).toBe(UNRELATED);
  });

  // What the installer stored before the rename: ids, and no Worker name.
  const RECORD = { d1: "d1-0", kv: KV, vectorize: true };

  it("finishes a half-done mempal install as mempal, on its own database", async () => {
    for (const started of [false, true]) {
      cf.scripts.clear();
      cf.live = false;
      // An unrelated `simply` must not get in the way, or be touched.
      cf.scripts.set("simply", UNRELATED);
      if (started) cf.scripts.set("mempal", worker());
      const storage = saved(RECORD);
      const backend = cf.backend({ storage });
      await backend.signIn();
      expect((await install(backend)).workerUrl).toBe(url);
      expect(cf.scripts.get("simply")).toBe(UNRELATED);
      expect(cf.scripts.get("mempal")!.bindings).toContainEqual({ type: "d1", name: "DB", database_id: "d1-0" });
      expect(counts()).toMatchObject({ d1: 1, kv: 1, vectorize: 1 });
      expect(storage.items.size).toBe(0);
    }
  });

  it("starts as simply when nothing of the old attempt is left", async () => {
    cf.d1 = [];
    cf.kv = [];
    cf.vectorize = [];
    const backend = cf.backend({ storage: saved(RECORD) });
    await backend.signIn();
    expect((await install(backend)).workerUrl).toBe("https://simply.acme.workers.dev");
  });

  it("does not install beside a Worker called mempal it cannot recognise", async () => {
    cf.d1 = [];
    cf.kv = [];
    cf.vectorize = [];
    cf.scripts.set("mempal", UNRELATED);
    const backend = cf.backend();
    await backend.signIn();
    await expect(install(backend)).rejects.toMatchObject({ resourceKind: "webApp" });
    expect(writes()).toEqual([]);
  });
});

describe("a page that closes midway", () => {
  it("gives the access back", async () => {
    const backend = cf.backend();
    await backend.signIn();
    const sent: string[] = [];
    backend.abandon((url, body) => sent.push(`${url} ${body}`));
    backend.abandon((url, body) => sent.push(`${url} ${body}`));
    expect(sent).toEqual([`${BRIDGE}/oauth/revoke {"token":"token-1"}`]);
  });
});
