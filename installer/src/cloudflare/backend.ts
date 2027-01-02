/**
 * The real `CloudflareBackend`. The access token and the password of the simply memory
 * in use live in this page's memory only. The ids of what an unfinished install
 * created also go to `storage`, so a refresh does not strand it.
 *
 * The access is given back as soon as an install, a search or a reset ends, whichever
 * way it ends, so trying again starts with a new sign-in.
 */
import type { Account, CloudflareBackend, InstallDetails } from "../platform/backend";
import { MIN_PASSWORD_LENGTH } from "../platform/password";
import type { RotateError, RotateStage } from "../rotation-state";
import { w } from "../i18n/web-text";
import type { WorkerBundle } from "./bundle";
import { CfClient, CfError, type Sleep } from "./client";
import { normalizeAddress, probeExisting, resettableAddress, turnOnTeamMode } from "./mempal";
import { confirmPassword, discover, preflight, provision, type Created } from "./provision";

export interface BackendOptions {
  bridge: string;
  /** Opens the Cloudflare sign-in and resolves to its one-time code. */
  authorize: () => Promise<{ code: string; verifier: string }>;
  loadBundle: () => Promise<WorkerBundle>;
  fetch: typeof fetch;
  sleep: Sleep;
  /** The browser's own storage, when it allows any. */
  storage?: Pick<Storage, "getItem" | "setItem" | "removeItem">;
}

export const UNFINISHED_KEY = "simply-unfinished-setup:";

function readUnfinished(storage: BackendOptions["storage"], accountId: string): Created {
  try {
    const saved: unknown = JSON.parse(storage?.getItem(UNFINISHED_KEY + accountId) ?? "null");
    return typeof saved === "object" && saved !== null ? (saved as Created) : {};
  } catch {
    return {};
  }
}

function saveUnfinished(storage: BackendOptions["storage"], accountId: string, made: Created): void {
  try {
    if (Object.keys(made).length > 0) storage?.setItem(UNFINISHED_KEY + accountId, JSON.stringify(made));
    else storage?.removeItem(UNFINISHED_KEY + accountId);
  } catch {
    // Storage is off or full: a retry still works until the page is refreshed.
  }
}

export interface LiveBackend extends CloudflareBackend {
  /** For a page that is closing: gives the access back without waiting for an answer. */
  abandon(send: (url: string, body: string) => void): void;
}

const resetError = (stage: RotateStage, detail: string): RotateError => ({ stage, detail });

export function createBackend(options: BackendOptions): LiveBackend {
  const { bridge, sleep } = options;
  // Called as a bare function: `fetch` refuses to run as a method of another object.
  const request: typeof fetch = (input, init) => options.fetch(input, init);

  let token: string | null = null;
  let accounts: Account[] = [];
  const created = new Map<string, Created>();
  let current: { url: string; password: string } | null = null;

  const client = (accountId?: string) =>
    new CfClient({ bridge, token: token!, accountId, fetch: request, sleep });

  const signOut = async () => {
    const held = token;
    token = null;
    if (!held) return;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const answer = await request(`${bridge}/oauth/revoke`, { method: "POST", body: JSON.stringify({ token: held }) });
        if (answer.ok) return;
      } catch {
        // Offline for a moment. The access also runs out by itself.
      }
      if (attempt < 3) await sleep(500 * attempt);
    }
  };

  const use = (url: string, password: string, teamMode: boolean): InstallDetails => {
    current = { url, password };
    return { workerUrl: url, mcpUrl: `${url}/mcp`, teamMode };
  };

  /** The signed-in account and Worker that really holds the simply memory at `url`, by its bindings and not its name alone. */
  const holderOf = async (url: string, manifest: WorkerBundle["manifest"]) => {
    let problem: unknown;
    for (const { id } of accounts) {
      try {
        const held = (await discover(client(id), manifest)).find((found) => found.url === url);
        if (held) return { accountId: id, script: held.name };
      } catch (error) {
        // An account without a web address throws a string: it holds no simply memory.
        if (error instanceof Error) problem = error;
      }
    }
    throw problem ?? w("error.notInAccount");
  };

  return {
    async signIn() {
      // First, before any await: the browser only allows the window during the click.
      const signedIn = options.authorize();
      const [{ code, verifier }] = await Promise.all([signedIn, signOut()]);
      const failed = w("error.accountsUnread");
      try {
        const answer = await request(`${bridge}/oauth/token`, {
          method: "POST",
          body: JSON.stringify({ code, code_verifier: verifier }),
        });
        const body = (await answer.json()) as { access_token?: string };
        if (!answer.ok || !body.access_token) throw failed;
        token = body.access_token;
        accounts = await client().listAccounts();
      } catch {
        await signOut();
        throw failed;
      }
      if (accounts.length === 0) {
        await signOut();
        throw w("error.noAccount");
      }
      return accounts;
    },

    async provision({ accountId, teamMode, password }, onStep) {
      const account = accounts.find((a) => a.id === accountId);
      if (!token || !account) throw w("error.signInFirst");
      if (!password) throw w("error.choosePassword");
      try {
        const mine = created.get(accountId) ?? readUnfinished(options.storage, accountId);
        created.set(accountId, mine);
        // Before anything is created, so a failed download leaves nothing behind.
        const bundle = await options.loadBundle();
        const api = client(accountId);
        const found = await preflight(api, bundle.manifest, mine);
        if (found.kind === "existing") {
          throw {
            kind: "existingBrainFound",
            errorKey: "GuardExistingBrain",
            message: w("error.existing"),
            url: found.url,
          };
        }
        if (found.kind === "conflict") {
          throw {
            kind: "resourceNameConflict",
            errorKey: "GuardNameConflict",
            message: w("error.conflict", { resource: w(`resource.${found.resourceKind}`) }),
            resourceKind: found.resourceKind,
          };
        }
        const url = await provision({
          client: api,
          bundle,
          script: found.script,
          accountName: account.name,
          password,
          teamMode,
          created: mine,
          save: () => saveUnfinished(options.storage, accountId, mine),
          onStep,
          fetch: request,
          sleep,
        });
        created.delete(accountId);
        // Nothing left to do with the password, so it is not kept.
        return use(url, "", teamMode);
      } catch (error) {
        if (error instanceof CfError && error.kind === "unauthorized") throw w("error.expired");
        if (error instanceof Error) {
          const { message } = error;
          const detail =
            error instanceof CfError && error.kind === "api"
              ? w("cloudflare.said", { message })
              : message.endsWith(".") ? message : w("error.sentence", { message });
          throw {
            kind: "provisioningFailed",
            errorKey: "ErrorProvisioningDetail",
            message: w("error.stopped", {
              detail: error instanceof TypeError ? w("error.browser", { message: detail }) : detail,
            }),
          };
        }
        throw error;
      } finally {
        await signOut();
      }
    },

    async discover(accountId) {
      if (!token || !accounts.some((a) => a.id === accountId)) throw w("error.signInFirst");
      try {
        const { manifest } = await options.loadBundle();
        return await discover(client(accountId), manifest);
      } catch (error) {
        if (error instanceof CfError && error.kind === "unauthorized") throw w("error.expired");
        if (error instanceof Error) {
          throw w("error.searchFailed");
        }
        throw error;
      } finally {
        await signOut();
      }
    },

    async connectExisting(address, typed) {
      const url = normalizeAddress(address);
      const password = typed.trim();
      if (!password) {
        throw {
          errorKey: "ErrorEmptyPassword",
          message: w("error.emptyPassword"),
        };
      }
      switch (await probeExisting(request, url, password)) {
        case "valid":
          return use(url, password, false);
        case "wrongPassword":
          throw {
            errorKey: "ErrorWrongPassword",
            message: w("error.wrongPassword"),
          };
        case "notAMempal":
          throw w("error.notASimply");
        case "unreachable":
          throw w("error.unreachable");
      }
    },

    resettableAddress,

    async resetPassword(address, typed, onStep) {
      const password = typed.trim();
      if (password.length < MIN_PASSWORD_LENGTH) {
        throw resetError("notSent", w("error.shortPassword", { count: String(MIN_PASSWORD_LENGTH) }));
      }
      if (!token) throw resetError("notSent", w("error.signInFirst"));
      let url: string;
      let sent = false;
      onStep({ step: "secret", status: "running" });
      try {
        url = resettableAddress(address);
        const { manifest } = await options.loadBundle();
        const { accountId, script } = await holderOf(url, manifest);
        sent = true;
        await client(accountId).putPassword(script, password);
      } catch (error) {
        onStep({ step: "secret", status: "error" });
        if (!(error instanceof Error)) throw resetError("notSent", String(error));
        if (!(error instanceof CfError)) throw resetError("notSent", w("error.loadFailed"));
        const detail =
          error.kind === "unauthorized"
            ? w("error.notAllowed")
            : error.kind === "network"
              ? w("error.cloudflareUnreachable")
              : w("cloudflare.said", { message: error.message });
        throw resetError(sent && error.unsure ? "unconfirmed" : "notSent", detail);
      } finally {
        await signOut();
      }
      onStep({ step: "secret", status: "done" });
      if (!(await confirmPassword({ url, password, fetch: request, sleep }, onStep))) {
        throw resetError("unconfirmed", w("error.notAccepted"));
      }
      use(url, password, false);
    },

    connection: () => current && use(current.url, current.password, false),

    async setTeamMode(teamMode) {
      // "Just me" is already how a simply memory without a team behaves.
      if (!teamMode) return;
      if (!current || !(await turnOnTeamMode(request, current.url, current.password))) {
        throw w("error.teamMode");
      }
    },

    dashboardUrl: () => current?.url ?? null,

    abandon(send) {
      if (!token) return;
      send(`${bridge}/oauth/revoke`, JSON.stringify({ token }));
      token = null;
    },
  };
}
