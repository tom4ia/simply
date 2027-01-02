/**
 * Creates a simply memory in the signed-in account. A port of
 * src-tauri/src/cf/provision.rs and discover.rs: same order, same guards, and
 * every create is preceded by a look, so a retry never duplicates anything.
 */
import type { ProvisionStep, ResetStep } from "../platform/backend";
import type { WorkerBundle, WorkerManifest } from "./bundle";
import { CfError, type Binding, type CfClient, type Sleep } from "./client";
import { FIRST_WORKER_NAME, WORKER_NAME, WORKER_NAMES, type WorkerName } from "./names";
import { NEW_INSTALL_SEARCH } from "./search";
import { w } from "../i18n/web-text";
import { checkCapture, checkHealth, checkSearchModel, probeExisting, turnOnTeamMode, type Answer } from "./mempal";

/** Not the desktop app's "second-brain-oauth": that one belongs to desktop installs. */
export const KV_TITLE = "mempal-oauth";
const WORKSPACE_PROPERTY = "workspace_id";
const ATTEMPTS = 12;
const WAIT_MS = 8000;

export type ResourceKind = "memoryStorage" | "smartSearch" | "webApp";

export type Preflight =
  /** `script` is the Worker to create, or to finish. */
  | { kind: "clear"; script: WorkerName }
  | { kind: "existing"; url: string }
  | { kind: "conflict"; resourceKind: ResourceKind };

/**
 * What an unfinished install created in one account, so a retry recognises its
 * own work, also after a refresh. Forgotten once the simply memory can be opened: from
 * then on it is somebody's. Anything else with one of our names is never reused.
 */
export interface Created {
  d1?: string;
  kv?: string;
  vectorize?: boolean;
  /** The Worker it is for. Missing in one started before the rename. */
  script?: string;
}

/** One hostname label, so a value from an API can never move an address to another host. */
const isSafeLabel = (name: string) => /^[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?$/.test(name);
const workersDevUrl = (script: string, subdomain: string) => `https://${script}.${subdomain}.workers.dev`;

/** Every index a simply memory may use, including the ones a better search model moves it to. */
const indexNames = (base: string) => [base, `${base}-768`, `${base}-1024`, `${base}-m3`];

/** Bindings are account state: unlike anything it serves, a Worker cannot fake them. */
export function looksLikeMempal(bindings: Binding[], vectorizeName: string): boolean {
  const names = indexNames(vectorizeName);
  return (
    bindings.some((b) => b.type === "vectorize" && names.includes(String(b.index_name))) &&
    bindings.some((b) => b.type === "d1")
  );
}

/**
 * Reads everything with a fixed name before anything is created. An account has
 * one install: a simply memory under either name is found, never doubled.
 */
export async function preflight(client: CfClient, manifest: WorkerManifest, created: Created): Promise<Preflight> {
  const [subdomain, scripts, d1, kv, vectorize] = await Promise.all([
    client.accountSubdomain(),
    client.listWorkers(),
    client.findD1(manifest.d1Name),
    client.findKv(KV_TITLE),
    client.vectorizeExists(manifest.vectorizeName),
  ]);
  let unfinished: WorkerName | undefined;
  const taken: WorkerName[] = [];
  for (const name of WORKER_NAMES.filter((n) => scripts.includes(n))) {
    const bindings = await client.scriptBindings(name).catch((error: unknown) => {
      if (error instanceof CfError && error.kind === "api") return [];
      throw error;
    });
    // Ours, but setup stopped before it could be opened: nobody has used it.
    if (created.d1 && d1 === created.d1 && bindings.some((b) => b.type === "d1" && (b.database_id ?? b.id) === d1)) {
      unfinished = name;
    } else if (looksLikeMempal(bindings, manifest.vectorizeName) && subdomain && isSafeLabel(subdomain)) {
      return { kind: "existing", url: workersDevUrl(name, subdomain) };
    } else {
      taken.push(name);
    }
  }
  if (unfinished) return { kind: "clear", script: unfinished };
  // Whatever this browser started is finished under its own name. No name stored
  // beside it means it was started before the rename.
  const started = Boolean((d1 && d1 === created.d1) || (kv && kv === created.kv) || (vectorize && created.vectorize));
  const script = started && created.script !== WORKER_NAME ? FIRST_WORKER_NAME : WORKER_NAME;
  // An unrecognised `mempal` always stops: it may be an install we cannot read.
  if (taken.includes(script) || taken.includes(FIRST_WORKER_NAME)) return { kind: "conflict", resourceKind: "webApp" };
  if ((d1 && d1 !== created.d1) || (kv && kv !== created.kv)) {
    return { kind: "conflict", resourceKind: "memoryStorage" };
  }
  if (vectorize && !created.vectorize) return { kind: "conflict", resourceKind: "smartSearch" };
  return { kind: "clear", script };
}

export async function discover(client: CfClient, manifest: WorkerManifest): Promise<{ name: WorkerName; url: string }[]> {
  const subdomain = await client.accountSubdomain();
  if (!subdomain || !isSafeLabel(subdomain)) {
    throw w("error.noWebAddress");
  }
  const scripts = await client.listWorkers();
  const found: { name: WorkerName; url: string }[] = [];
  for (const name of WORKER_NAMES.filter((n) => scripts.includes(n))) {
    if (looksLikeMempal(await client.scriptBindings(name), manifest.vectorizeName)) {
      found.push({ name, url: workersDevUrl(name, subdomain) });
    }
  }
  return found;
}

export function slugify(name: string): string {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-/, "").slice(0, 40).replace(/-$/, "");
  return slug || "simply";
}

async function ensureSubdomain(client: CfClient, accountName: string): Promise<string> {
  const existing = await client.accountSubdomain();
  if (existing) return existing;
  const base = slugify(accountName);
  let refusal: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    const [random] = crypto.getRandomValues(new Uint16Array(1));
    try {
      return await client.registerSubdomain(attempt === 0 ? base : `${base}-${String(random % 10000).padStart(4, "0")}`);
    } catch (error) {
      // A taken name is an API error: try another.
      if (!(error instanceof CfError) || error.kind !== "api") throw error;
      refusal = error;
    }
  }
  throw refusal;
}

/**
 * Finds or creates. A create whose answer was lost on the way still happened,
 * so an error is checked against the account before it is believed: the name
 * was free a moment ago, which makes it ours if it is there now.
 */
async function findOrCreate(
  find: () => Promise<string | null>,
  create: () => Promise<string>,
  record: (id: string) => void,
): Promise<string> {
  const existing = await find();
  if (existing) return existing;
  let id: string;
  try {
    id = await create();
  } catch (error) {
    if (error instanceof CfError && error.kind === "unauthorized") throw error;
    const landed = await find().catch(() => null);
    if (!landed) throw error;
    id = landed;
  }
  record(id);
  return id;
}

export function workerMetadata(
  manifest: WorkerManifest,
  ids: { d1: string; kv: string },
  password: string,
  assetsJwt: string,
) {
  return {
    main_module: "worker.js",
    compatibility_date: manifest.compatibilityDate,
    compatibility_flags: manifest.compatibilityFlags,
    bindings: [
      { type: "d1", name: manifest.d1Binding, database_id: ids.d1 },
      { type: "vectorize", name: manifest.vectorizeBinding, index_name: manifest.vectorizeName },
      { type: "kv_namespace", name: manifest.kvBinding, namespace_id: ids.kv },
      { type: "ai", name: manifest.aiBinding },
      { type: "secret_text", name: "AUTH_TOKEN", text: password },
      ...Object.entries(manifest.vars).map(([name, text]) => ({ type: "plain_text", name, text })),
      ...manifest.rateLimits.map((r) => ({ type: "ratelimit", ...r })),
    ],
    assets: {
      jwt: assetsJwt,
      config: { html_handling: "auto-trailing-slash", not_found_handling: "none", run_worker_first: false },
    },
    observability: { enabled: true },
  };
}

export interface ProvisionInput {
  client: CfClient;
  bundle: WorkerBundle;
  /** From `preflight`. */
  script: WorkerName;
  accountName: string;
  password: string;
  teamMode: boolean;
  created: Created;
  /** Called after every change to `created`. */
  save: () => void;
  onStep: (step: ProvisionStep) => void;
  fetch: typeof fetch;
  sleep: Sleep;
}

/** Returns the new simply memory's address once it has answered and saved something. */
export async function provision(input: ProvisionInput): Promise<string> {
  const { client, bundle, script, password, created, save, sleep } = input;
  const { manifest } = bundle;
  created.script = script;

  const step = async <T>(id: ProvisionStep["step"], work: () => Promise<T>): Promise<T> => {
    input.onStep({ step: id, status: "running" });
    try {
      const value = await work();
      input.onStep({ step: id, status: "done" });
      return value;
    } catch (error) {
      input.onStep({ step: id, status: "error" });
      throw error;
    }
  };

  /** A new address, and the password set on it, take a while to reach every Cloudflare location. */
  const settle = async (ask: () => Promise<Answer>, problem: string) => {
    for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
      const answer = await ask();
      if (answer === "ok") return;
      if (answer === "failed") break;
      if (attempt < ATTEMPTS) await sleep(WAIT_MS);
    }
    throw new Error(problem);
  };

  const subdomain = await step("space", () => ensureSubdomain(client, input.accountName));

  const ids = await step("memory", async () => ({
    d1: await findOrCreate(
      () => client.findD1(manifest.d1Name),
      () => client.createD1(manifest.d1Name),
      (id) => {
        created.d1 = id;
        save();
      },
    ),
    kv: await findOrCreate(
      () => client.findKv(KV_TITLE),
      () => client.createKv(KV_TITLE),
      (id) => {
        created.kv = id;
        save();
      },
    ),
  }));

  const multilingual = await step("recall", async () => {
    const name = manifest.vectorizeName;
    let isNew = false;
    await findOrCreate(
      async () => ((await client.vectorizeExists(name)) ? name : null),
      async () => {
        await client.createVectorize(name, NEW_INSTALL_SEARCH.dimensions, manifest.vectorizeMetric);
        return name;
      },
      () => {
        isNew = created.vectorize = true;
        save();
      },
    );
    // Search can only filter by workspace on vectors written after this exists.
    if (!(await client.metadataIndexes(name)).includes(WORKSPACE_PROPERTY)) {
      if (isNew || (await client.vectorCount(name)) === 0) await client.createMetadataIndex(name, WORKSPACE_PROPERTY);
    }
    // A setup left unfinished before the multilingual model has an index only the
    // Worker's default model fits, so it is finished with that one.
    const fits = isNew || (await client.vectorizeDimensions(name)) === NEW_INSTALL_SEARCH.dimensions;
    if (fits) await client.putSearchSettings(ids.kv);
    return fits;
  });

  const url = workersDevUrl(script, subdomain);
  await step("finish", async () => {
    const jwt = await client.uploadAssets(script, bundle.assets);
    await client.deployWorker(script, workerMetadata(manifest, ids, password, jwt), bundle.code);
    await client.setCron(script, manifest.cron);
    await client.enableScriptSubdomain(script);
    // It can be opened from here on, so a retry must never replace it.
    delete created.d1;
    delete created.kv;
    delete created.vectorize;
    delete created.script;
    save();
    await settle(() => checkHealth(input.fetch, url, password), w("error.notAnswering"));
    if (multilingual) {
      const model = NEW_INSTALL_SEARCH.settings.EMBEDDING_MODEL;
      await settle(() => checkSearchModel(input.fetch, url, password, model), w("error.notAnswering"));
    }
    await settle(() => checkCapture(input.fetch, url, password), w("error.couldNotSave"));
    if (input.teamMode) {
      await settle(
        async () => ((await turnOnTeamMode(input.fetch, url, password)) ? "ok" : "waiting"),
        w("error.teamModeOff"),
      );
    }
  });
  return url;
}

/**
 * Waits until the simply memory accepts its new password. Until the change reaches
 * every Cloudflare location, a refusal is the expected answer. A simply memory whose
 * search is unwell still counts: the question is only whether the password works.
 */
export async function confirmPassword(
  input: { url: string; password: string; fetch: typeof fetch; sleep: Sleep },
  onStep: (step: ResetStep) => void,
): Promise<boolean> {
  onStep({ step: "confirm", status: "running" });
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    if ((await probeExisting(input.fetch, input.url, input.password)) === "valid") {
      onStep({ step: "confirm", status: "done" });
      return true;
    }
    if (attempt < ATTEMPTS) await input.sleep(WAIT_MS);
  }
  onStep({ step: "confirm", status: "error" });
  return false;
}
