/**
 * The web installer end to end against a fake Cloudflare: the real page code,
 * through the real bridge code. Nothing here has touched a real account.
 */
import { describe, it, expect, beforeEach } from "vitest";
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
      workerUrl: "https://mempal.acme-corp-s-account.workers.dev",
      mcpUrl: "https://mempal.acme-corp-s-account.workers.dev/mcp",
      teamMode: false,
    });
    expect(counts()).toEqual(ONE_OF_EACH);
    expect(cf.metadataIndexes).toEqual(["workspace_id"]);
    expect(cf.cron).toEqual(["0 1 * * *", "30 * * * *"]);
    expect(cf.password).toBe(PASSWORD);
    expect(cf.memories).toEqual(["Mempal setup complete"]);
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
    expect(cf.scripts.get("mempal")!.bindings).toEqual([
      { type: "d1", name: "DB", database_id: "d1-0" },
      { type: "vectorize", name: "VECTORIZE", index_name: "mempal-vectors" },
      { type: "kv_namespace", name: "OAUTH_KV", namespace_id: "kv-0" },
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

  it("never sends anything about the Mempal's content through the bridge", async () => {
    const backend = cf.backend();
    await backend.signIn();
    await install(backend, true);
    expect(cf.mempalCalls).toEqual(["GET /health", "POST /capture", "PATCH /config"]);
    expect(cf.upstream.every((u) => /^https:\/\/(api|dash)\.cloudflare\.com\//.test(u.url))).toBe(true);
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

  it("can be turned on for a Mempal that was just connected", async () => {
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
    ["the Worker", "PUT", "/workers/scripts/mempal"],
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
      url: "https://mempal.acme-corp-s-account.workers.dev",
    });
    expect(counts()).toEqual(ONE_OF_EACH);
  });
});

describe("an account that is not empty", () => {
  const writes = () => cf.upstream.filter((u) => u.method !== "GET" && u.url.includes("/client/v4/"));

  it("changes nothing when it already has a Mempal, and finds it", async () => {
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
    expect(await third.discover(ACCOUNT)).toEqual([{ name: "mempal", url: workerUrl }]);
    expect(cf.tokens.size).toBe(0);
  });

  it("never takes over a Worker or a database it did not create", async () => {
    cf.scripts.set("mempal", { bindings: [{ type: "kv_namespace", name: "X" }] });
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

describe("connecting a Mempal that exists", () => {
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
