/**
 * The Cloudflare calls the installer makes, through the bridge. A port of
 * src-tauri/src/cf/api.rs: same endpoints, same retry rule.
 */
import type { Account } from "../platform/backend";
import type { AssetFile } from "./bundle";
import { SETTINGS_BODY, SETTINGS_KEY } from "./search";
import { w, type WebKey } from "../i18n/web-text";

export type CfErrorKind = "unauthorized" | "api" | "network";

export class CfError extends Error {
  constructor(
    readonly kind: CfErrorKind,
    message: string,
    /** An attempt may have taken effect although its answer was lost or unreadable. */
    readonly unsure = false,
  ) {
    super(message);
  }
}

export type Binding = Record<string, unknown> & { type?: string };
type Fetch = typeof fetch;
export type Sleep = (ms: number) => Promise<void>;

interface Envelope<T> {
  success?: boolean;
  errors?: { code?: number; message?: string }[] | null;
  result?: T | null;
}

const MAX_ATTEMPTS = 3;

export interface ClientOptions {
  bridge: string;
  token: string;
  accountId?: string;
  fetch: Fetch;
  sleep: Sleep;
}

export class CfClient {
  constructor(private readonly options: ClientOptions) {}

  private account(rest: string): string {
    return `/accounts/${this.options.accountId}${rest}`;
  }

  /** `body` is a function so a multipart body is rebuilt for every attempt. */
  private async send<T>(
    method: "GET" | "POST" | "PUT",
    path: string,
    body?: () => FormData | string,
    token = this.options.token,
    textType = "application/json",
  ): Promise<T | null> {
    const { bridge, fetch, sleep } = this.options;
    let unsure = false;
    for (let attempt = 1; ; attempt++) {
      const last = attempt >= MAX_ATTEMPTS;
      try {
        const payload = body?.();
        const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
        if (typeof payload === "string") headers["Content-Type"] = textType;
        const response = await fetch(`${bridge}/api${path}`, { method, headers, body: payload });
        if (response.status === 401 || response.status === 403) {
          throw new CfError("unauthorized", w("cloudflare.refused"), unsure);
        }
        const envelope = (await response.json().catch(() => null)) as Envelope<T> | null;
        // Workers assets endpoints leave `success` out, so only `false` is a failure.
        if (envelope && response.ok && envelope.success !== false && !envelope.errors?.length) {
          return envelope.result ?? null;
        }
        unsure ||= response.status >= 500 || (response.ok && !envelope);
        if (last || (response.status !== 429 && response.status < 500)) {
          throw new CfError("api", envelope?.errors?.[0]?.message ?? `HTTP ${response.status}`, unsure);
        }
      } catch (error) {
        if (error instanceof CfError) throw error;
        unsure = true;
        if (last) throw new CfError("network", w("cloudflare.unreachable"), unsure);
      }
      await sleep(800 * attempt * attempt);
    }
  }

  private async required<T>(what: WebKey, result: Promise<T | null>): Promise<T> {
    const value = await result;
    if (value === null) throw new CfError("api", w("cloudflare.missing", { what: w(what) }));
    return value;
  }

  listAccounts(): Promise<Account[]> {
    return this.required("cloudflare.accountList", this.send<Account[]>("GET", "/accounts?per_page=50"));
  }

  async accountSubdomain(): Promise<string | null> {
    try {
      const result = await this.send<{ subdomain?: string | null }>("GET", this.account("/workers/subdomain"));
      return result?.subdomain || null;
    } catch (error) {
      // An account that never had one answers with an error.
      if (error instanceof CfError && error.kind === "api") return null;
      throw error;
    }
  }

  async registerSubdomain(subdomain: string): Promise<string> {
    const result = await this.required(
      "cloudflare.webAddress",
      this.send<{ subdomain?: string }>("PUT", this.account("/workers/subdomain"), () => JSON.stringify({ subdomain })),
    );
    return result.subdomain ?? subdomain;
  }

  async listWorkers(): Promise<string[]> {
    const scripts = await this.send<{ id: string }[]>("GET", this.account("/workers/scripts"));
    return (scripts ?? []).map((s) => s.id).filter(Boolean);
  }

  async scriptBindings(script: string): Promise<Binding[]> {
    const settings = await this.send<{ bindings?: Binding[] }>("GET", this.account(`/workers/scripts/${script}/settings`));
    return settings?.bindings ?? [];
  }

  async findD1(name: string): Promise<string | null> {
    const found = await this.send<{ uuid: string; name: string }[]>(
      "GET",
      this.account(`/d1/database?name=${name}&per_page=100`),
    );
    // `name` is a search, not an exact match.
    return found?.find((d) => d.name === name)?.uuid ?? null;
  }

  async createD1(name: string): Promise<string> {
    const body = () => JSON.stringify({ name });
    return (await this.required("cloudflare.database", this.send<{ uuid: string }>("POST", this.account("/d1/database"), body))).uuid;
  }

  async findKv(title: string): Promise<string | null> {
    // Listing cannot filter by title, so read every page.
    for (let page = 1; ; page++) {
      const found =
        (await this.send<{ id: string; title: string }[]>(
          "GET",
          this.account(`/storage/kv/namespaces?per_page=100&page=${page}`),
        )) ?? [];
      const match = found.find((n) => n.title === title);
      if (match) return match.id;
      if (found.length < 100) return null;
    }
  }

  async createKv(title: string): Promise<string> {
    const body = () => JSON.stringify({ title });
    return (
      await this.required("cloudflare.keyValueStore", this.send<{ id: string }>("POST", this.account("/storage/kv/namespaces"), body))
    ).id;
  }

  /** Stores the search a new install starts with. Only for a store this install created. */
  async putSearchSettings(kv: string): Promise<void> {
    await this.send(
      "PUT",
      this.account(`/storage/kv/namespaces/${kv}/values/${SETTINGS_KEY}`),
      () => SETTINGS_BODY,
      this.options.token,
      "application/octet-stream",
    );
  }

  async vectorizeExists(name: string): Promise<boolean> {
    try {
      return (await this.send("GET", this.account(`/vectorize/v2/indexes/${name}`))) !== null;
    } catch (error) {
      // A missing index is an API error. If it is another problem, create fails loudly.
      if (error instanceof CfError && error.kind === "api") return false;
      throw error;
    }
  }

  async createVectorize(name: string, dimensions: number, metric: string): Promise<void> {
    await this.send("POST", this.account("/vectorize/v2/indexes"), () =>
      JSON.stringify({ name, config: { dimensions, metric } }),
    );
  }

  /** The size an index was really created with, which can never change. */
  async vectorizeDimensions(name: string): Promise<number> {
    const index = await this.required(
      "cloudflare.searchSettings",
      this.send<{ config?: { dimensions?: number } }>("GET", this.account(`/vectorize/v2/indexes/${name}`)),
    );
    return this.required("cloudflare.searchSettings", Promise.resolve(index.config?.dimensions ?? null));
  }

  async vectorCount(name: string): Promise<number | null> {
    const info = await this.send<{ vectorCount?: number }>("GET", this.account(`/vectorize/v2/indexes/${name}/info`));
    return info?.vectorCount ?? null;
  }

  async metadataIndexes(name: string): Promise<string[]> {
    const list = await this.required(
      "cloudflare.searchSettings",
      this.send<{ metadataIndexes?: { propertyName: string }[] }>(
        "GET",
        this.account(`/vectorize/v2/indexes/${name}/metadata_index/list`),
      ),
    );
    return (list.metadataIndexes ?? []).map((m) => m.propertyName);
  }

  async createMetadataIndex(name: string, propertyName: string): Promise<void> {
    await this.send("POST", this.account(`/vectorize/v2/indexes/${name}/metadata_index/create`), () =>
      JSON.stringify({ propertyName, indexType: "string" }),
    );
  }

  /** Uploads the dashboard files Cloudflare does not have yet; returns the completion token. */
  async uploadAssets(script: string, files: AssetFile[]): Promise<string> {
    const manifest = Object.fromEntries(files.map((f) => [f.path, { hash: f.hash, size: f.size }]));
    const session = await this.required(
      "cloudflare.uploadSession",
      this.send<{ jwt?: string; buckets?: string[][] | null }>(
        "POST",
        this.account(`/workers/scripts/${script}/assets-upload-session`),
        () => JSON.stringify({ manifest }),
      ),
    );
    if (!session.jwt) throw new CfError("api", w("cloudflare.missing", { what: w("cloudflare.uploadToken") }));
    if (!session.buckets?.length) return session.jwt;

    let completion: string | undefined;
    for (const bucket of session.buckets) {
      const form = () => {
        const data = new FormData();
        for (const hash of bucket) {
          const file = files.find((f) => f.hash === hash);
          if (file) data.append(hash, new Blob([file.base64], { type: file.mime }), hash);
        }
        return data;
      };
      // This one call is authorized by the upload session, not the account token.
      const done = await this.send<{ jwt?: string }>(
        "POST",
        this.account("/workers/assets/upload?base64=true"),
        form,
        session.jwt,
      );
      completion = done?.jwt ?? completion;
    }
    if (!completion) throw new CfError("api", w("cloudflare.uploadUnfinished"));
    return completion;
  }

  async deployWorker(script: string, metadata: unknown, code: string): Promise<void> {
    await this.send("PUT", this.account(`/workers/scripts/${script}`), () => {
      const form = new FormData();
      form.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }), "metadata.json");
      form.append("worker.js", new Blob([code], { type: "application/javascript+module" }), "worker.js");
      return form;
    });
  }

  /** Replaces the simply memory's password and nothing else. It takes effect a little later. */
  async putPassword(script: string, password: string): Promise<void> {
    await this.send("PUT", this.account(`/workers/scripts/${script}/secrets`), () =>
      JSON.stringify({ name: "AUTH_TOKEN", text: password, type: "secret_text" }),
    );
  }

  async setCron(script: string, crons: string[]): Promise<void> {
    await this.send("PUT", this.account(`/workers/scripts/${script}/schedules`), () =>
      JSON.stringify(crons.map((cron) => ({ cron }))),
    );
  }

  async enableScriptSubdomain(script: string): Promise<void> {
    await this.send("POST", this.account(`/workers/scripts/${script}/subdomain`), () =>
      JSON.stringify({ enabled: true, previews_enabled: false }),
    );
  }
}
