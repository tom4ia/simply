/**
 * The real `CloudflareBackend`. Everything it holds (the access token, what it
 * created, the password of the Mempal in use) lives in this page's memory.
 *
 * The access is given back as soon as an install, a search or a reset ends, whichever
 * way it ends, so trying again starts with a new sign-in.
 */
import type { Account, CloudflareBackend, InstallDetails } from "../platform/backend";
import { MIN_PASSWORD_LENGTH } from "../platform/password";
import type { RotateError, RotateStage } from "../rotation-state";
import type { WorkerBundle } from "./bundle";
import { CfClient, CfError, type Sleep } from "./client";
import { normalizeAddress, probeExisting, resettableAddress, turnOnTeamMode } from "./mempal";
import { confirmPassword, discover, preflight, provision, type Created, type ResourceKind } from "./provision";

export interface BackendOptions {
  bridge: string;
  /** Opens the Cloudflare sign-in and resolves to its one-time code. */
  authorize: () => Promise<{ code: string; verifier: string }>;
  loadBundle: () => Promise<WorkerBundle>;
  fetch: typeof fetch;
  sleep: Sleep;
}

export interface LiveBackend extends CloudflareBackend {
  /** For a page that is closing: gives the access back without waiting for an answer. */
  abandon(send: (url: string, body: string) => void): void;
}

const EXPIRED = "Your Cloudflare sign-in expired. Please sign in again.";
const SIGN_IN_FIRST = "Please sign in to Cloudflare first.";

const NOT_IN_ACCOUNT =
  "We didn't find this simply memory in the Cloudflare account you signed in to. Sign in to the account that hosts it. If someone invited you to their team, ask them for a new sign-in token instead.";

const resetError = (stage: RotateStage, detail: string): RotateError => ({ stage, detail });

const RESOURCE_LABEL: Record<ResourceKind, string> = {
  memoryStorage: "memory storage",
  smartSearch: "a smart search index",
  webApp: "a web app",
};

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

  /** The signed-in account that really holds the Mempal at `url`, by its bindings and not its name alone. */
  const accountHolding = async (url: string, manifest: WorkerBundle["manifest"]) => {
    let problem: unknown;
    for (const { id } of accounts) {
      try {
        if ((await discover(client(id), manifest)).some((found) => found.url === url)) return id;
      } catch (error) {
        // An account without a web address throws a string: it holds no Mempal.
        if (error instanceof Error) problem = error;
      }
    }
    throw problem ?? NOT_IN_ACCOUNT;
  };

  return {
    async signIn() {
      // First, before any await: the browser only allows the window during the click.
      const signedIn = options.authorize();
      const [{ code, verifier }] = await Promise.all([signedIn, signOut()]);
      const failed = "You signed in, but we couldn't read your Cloudflare accounts. Try signing in again.";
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
        throw "This Cloudflare sign-in does not have an account where a simply memory can be created. Create or choose a Cloudflare account, then sign in again.";
      }
      return accounts;
    },

    async provision({ accountId, teamMode, password }, onStep) {
      const account = accounts.find((a) => a.id === accountId);
      if (!token || !account) throw SIGN_IN_FIRST;
      if (!password) throw "Choose a password first.";
      try {
        const mine = created.get(accountId) ?? {};
        created.set(accountId, mine);
        // Before anything is created, so a failed download leaves nothing behind.
        const bundle = await options.loadBundle();
        const api = client(accountId);
        const found = await preflight(api, bundle.manifest, mine);
        if (found.kind === "existing") {
          throw {
            kind: "existingBrainFound",
            errorKey: "GuardExistingBrain",
            message: "We found your existing simply memory. Connect to it with its password or a team sign-in token.",
            url: found.url,
          };
        }
        if (found.kind === "conflict") {
          throw {
            kind: "resourceNameConflict",
            errorKey: "GuardNameConflict",
            message: `This Cloudflare account already contains ${RESOURCE_LABEL[found.resourceKind]} with the name this installer needs. Nothing was changed. Choose another account or go back.`,
            resourceKind: found.resourceKind,
          };
        }
        const url = await provision({
          client: api,
          bundle,
          accountName: account.name,
          password,
          teamMode,
          created: mine,
          onStep,
          fetch: request,
          sleep,
        });
        created.delete(accountId);
        // Nothing left to do with the password, so it is not kept.
        return use(url, "", teamMode);
      } catch (error) {
        if (error instanceof CfError && error.kind === "unauthorized") throw EXPIRED;
        if (error instanceof Error) {
          const detail =
            error instanceof CfError && error.kind === "api" ? `Cloudflare said: "${error.message}"` : `${error.message.replace(/\.$/, "")}.`;
          throw {
            kind: "provisioningFailed",
            errorKey: "ErrorProvisioningDetail",
            message: `Setup stopped while creating your simply memory. ${detail} Sign in again to continue where it stopped.`,
          };
        }
        throw error;
      } finally {
        await signOut();
      }
    },

    async discover(accountId) {
      if (!token || !accounts.some((a) => a.id === accountId)) throw SIGN_IN_FIRST;
      try {
        const { manifest } = await options.loadBundle();
        return await discover(client(accountId), manifest);
      } catch (error) {
        if (error instanceof CfError && error.kind === "unauthorized") throw EXPIRED;
        if (error instanceof Error) {
          throw "We couldn't search this Cloudflare account right now. Paste your simply address instead.";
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
          message: "Enter the simply password or the team sign-in token from your invitation.",
        };
      }
      switch (await probeExisting(request, url, password)) {
        case "valid":
          return use(url, password, false);
        case "wrongPassword":
          throw {
            errorKey: "ErrorWrongPassword",
            message:
              "That password or team sign-in token does not work for this simply memory. Check the invitation or password and try again.",
          };
        case "notAMempal":
          throw "We couldn't find a simply memory at that address. Check the link in your invitation, or the address of your dashboard, then try again.";
        case "unreachable":
          throw "We couldn't reach that address. Check it and your internet connection, then try again.";
      }
    },

    resettableAddress,

    async resetPassword(address, typed, onStep) {
      const password = typed.trim();
      if (password.length < MIN_PASSWORD_LENGTH) {
        throw resetError("notSent", `Use at least ${MIN_PASSWORD_LENGTH} characters.`);
      }
      if (!token) throw resetError("notSent", SIGN_IN_FIRST);
      let url: string;
      let sent = false;
      onStep({ step: "secret", status: "running" });
      try {
        url = resettableAddress(address);
        const { manifest } = await options.loadBundle();
        const accountId = await accountHolding(url, manifest);
        sent = true;
        await client(accountId).putPassword(manifest.scriptName, password);
      } catch (error) {
        onStep({ step: "secret", status: "error" });
        if (!(error instanceof Error)) throw resetError("notSent", String(error));
        if (!(error instanceof CfError)) throw resetError("notSent", "We couldn't load what this needs. Check your connection.");
        const detail =
          error.kind === "unauthorized"
            ? "Cloudflare did not allow the change. Sign in again with the account that hosts this simply memory."
            : error.kind === "network"
              ? "We couldn't reach Cloudflare. Check your connection."
              : `Cloudflare said: "${error.message}"`;
        throw resetError(sent && error.unsure ? "unconfirmed" : "notSent", detail);
      } finally {
        await signOut();
      }
      onStep({ step: "secret", status: "done" });
      if (!(await confirmPassword({ url, password, fetch: request, sleep }, onStep))) {
        throw resetError("unconfirmed", "Your simply memory has not accepted the new password yet.");
      }
      use(url, password, false);
    },

    connection: () => current && use(current.url, current.password, false),

    async setTeamMode(teamMode) {
      // "Just me" is already how a Mempal without a team behaves.
      if (!teamMode) return;
      if (!current || !(await turnOnTeamMode(request, current.url, current.password))) {
        throw "We couldn't turn on team mode. Check your connection, then try again.";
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
