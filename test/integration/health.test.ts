import { describe, it, expect, beforeEach, vi } from "vitest";
import worker from "../../src/index"; import { SB_VERSION } from "../../src/env";
import { makeTestEnv, makeTestDb, makeVectorizeMock, makeMemoryKV } from "../helpers/make-env";
import { req } from "../helpers/make-request";
import { D1Mock } from "../helpers/d1-mock";
import { UPGRADED_AT_KV_KEY, VERSIONS_SINCE_KV_KEY, vectorizeFixHint } from "../../src/constants";
import { CONFIG_KEY } from "../../src/config";

const ctx = { waitUntil: (_: Promise<any>) => {} } as any;

describe("GET /health", () => {
  let db: D1Mock;
  beforeEach(() => { db = makeTestDb(); });

  it("returns 401 without auth", async () => {
    const env = makeTestEnv(db);
    const res = await worker.fetch(req("GET", "/health", { token: null }), env, ctx);
    expect(res.status).toBe(401);
  });

  it("reports vectorize ok when the index is reachable", async () => {
    const env = makeTestEnv(db, {
      VECTORIZE: makeVectorizeMock({ describe: vi.fn().mockResolvedValue({ dimensions: 384 }) }),
    });
    const res = await worker.fetch(req("GET", "/health"), env, ctx);
    expect(res.status).toBe(200);
    const data = await res.json() as any;
    expect(data.ok).toBe(true);
    expect(data.vectorize.ok).toBe(true);
    expect(data.vectorize.indexName).toBe("mempal-vectors");
  });

  it("echoes the Worker version (used by the desktop app's update check)", async () => {
    const env = makeTestEnv(db, {
      VECTORIZE: makeVectorizeMock({ describe: vi.fn().mockResolvedValue({ dimensions: 384 }) }),
    });
    const res = await worker.fetch(req("GET", "/health"), env, ctx);
    const data = await res.json() as any;
    expect(data.version).toBe(SB_VERSION);
    expect(SB_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("reports vectorize not-ok when the index is missing", async () => {
    const env = makeTestEnv(db, {
      VECTORIZE: makeVectorizeMock({ describe: vi.fn().mockRejectedValue(new Error("index not found")) }),
    });
    const res = await worker.fetch(req("GET", "/health"), env, ctx);
    expect(res.status).toBe(200);
    const data = await res.json() as any;
    expect(data.ok).toBe(false);
    expect(data.vectorize.ok).toBe(false);
    expect(data.vectorize.error).toContain("index not found");
  });

  it("includes history_since when the marker exists and omits it otherwise", async () => {
    const envNoMarker = makeTestEnv(db, {
      VECTORIZE: makeVectorizeMock({ describe: vi.fn().mockResolvedValue({ dimensions: 384 }) }),
    });
    const resNoMarker = await worker.fetch(req("GET", "/health"), envNoMarker, ctx);
    const dataNoMarker = await resNoMarker.json() as any;
    expect(dataNoMarker.history_since).toBeUndefined();

    const kv = makeMemoryKV();
    await kv.put(VERSIONS_SINCE_KV_KEY, "1789500000000");
    const envWithMarker = makeTestEnv(db, {
      VECTORIZE: makeVectorizeMock({ describe: vi.fn().mockResolvedValue({ dimensions: 384 }) }),
      OAUTH_KV: kv,
    });
    const resWithMarker = await worker.fetch(req("GET", "/health"), envWithMarker, ctx);
    const dataWithMarker = await resWithMarker.json() as any;
    expect(dataWithMarker.history_since).toBe(1789500000000);
  });

  it("reports the configured embedding dimensions, 384 unless the install says otherwise", async () => {
    const VECTORIZE = makeVectorizeMock({ describe: vi.fn().mockRejectedValue(new Error("index not found")) });
    const older = await (await worker.fetch(req("GET", "/health"), makeTestEnv(db, { VECTORIZE }), ctx)).json() as any;
    expect(older.vectorize.dimensions).toBe(384);
    const kv = makeMemoryKV();
    await kv.put(CONFIG_KEY, JSON.stringify({ EMBEDDING_DIM: 1024 }));
    const newer = await (await worker.fetch(req("GET", "/health"), makeTestEnv(db, { VECTORIZE, OAUTH_KV: kv }), ctx)).json() as any;
    expect(newer.vectorize.dimensions).toBe(1024);
    expect(vectorizeFixHint(newer.vectorize.dimensions)).toContain("--dimensions=1024 ");
  });

  it("includes upgraded_at only on an upgraded install", async () => {
    const fresh = await (await worker.fetch(req("GET", "/health"), makeTestEnv(db), ctx)).json() as any;
    expect(fresh.upgraded_at).toBeUndefined();
    const kv = makeMemoryKV();
    await kv.put(UPGRADED_AT_KV_KEY, "1789500000000");
    const upgraded = await (await worker.fetch(req("GET", "/health"), makeTestEnv(db, { OAUTH_KV: kv }), ctx)).json() as any;
    expect(upgraded.upgraded_at).toBe(1789500000000);
  });

  it("adds no D1 statement for history_since", async () => {
    // Each env gets its own db and a warm-up call first, so schema-init
    // statements (paid once per db) never pollute the comparison below.
    const dbWithMarker = makeTestDb();
    const kv = makeMemoryKV();
    await kv.put(VERSIONS_SINCE_KV_KEY, "1789500000000");
    const env = makeTestEnv(dbWithMarker, {
      VECTORIZE: makeVectorizeMock({ describe: vi.fn().mockResolvedValue({ dimensions: 384 }) }),
      OAUTH_KV: kv,
    });
    await worker.fetch(req("GET", "/health"), env, ctx);
    const prepare = vi.spyOn(env.DB, "prepare");
    await worker.fetch(req("GET", "/health"), env, ctx);
    const withMarkerCalls = prepare.mock.calls.length;

    const dbNoMarker = makeTestDb();
    const envNoMarker = makeTestEnv(dbNoMarker, {
      VECTORIZE: makeVectorizeMock({ describe: vi.fn().mockResolvedValue({ dimensions: 384 }) }),
      OAUTH_KV: makeMemoryKV(),
    });
    await worker.fetch(req("GET", "/health"), envNoMarker, ctx);
    const prepare2 = vi.spyOn(envNoMarker.DB, "prepare");
    await worker.fetch(req("GET", "/health"), envNoMarker, ctx);
    expect(withMarkerCalls).toBe(prepare2.mock.calls.length);
  });
});
