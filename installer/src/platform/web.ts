// The browser half of the adapter. It owns what a browser can do by itself
// (clipboard, links, the password held in page memory) and hands everything
// that touches a Cloudflare account to a `CloudflareBackend`.
import type { Platform } from "./types";
import type { CloudflareBackend, ProvisionStep, ResetStep } from "./backend";
import { checkPassword, generatePassword, MIN_PASSWORD_LENGTH } from "./password";
import { announce, previewBackend } from "./preview";
import { w } from "../i18n/web-text";
import { createBackend } from "../cloudflare/backend";
import { loadBundle } from "../cloudflare/bundle";
import { cancelSignIn, signInWindow } from "../cloudflare/popup";
import { panelUrl } from "../web/panel";

// Set at build time (installer/.env.example). None of these are secret.
const clientId = import.meta.env.VITE_CF_OAUTH_CLIENT_ID ?? "";
const scopes = import.meta.env.VITE_CF_OAUTH_SCOPES ?? "";
const bridge = (import.meta.env.VITE_BRIDGE_URL ?? "").replace(/\/+$/, "");

export const IS_WEB = true as boolean;
/** True until every setting above is present: the stub installs nothing. */
export const IS_PREVIEW = !(clientId && scopes && bridge) as boolean;

function liveBackend(): CloudflareBackend {
  let storage: Storage | undefined;
  try {
    storage = window.localStorage;
  } catch {
    // Blocked by the browser's settings.
  }
  const live = createBackend({
    bridge,
    authorize: () => signInWindow({ clientId, scopes, redirectUri: `${window.location.origin}/oauth/callback` }),
    loadBundle: () => loadBundle(window.fetch.bind(window)),
    fetch: window.fetch.bind(window),
    sleep: (ms) => new Promise((done) => window.setTimeout(done, ms)),
    storage,
  });
  // Leaving midway gives the Cloudflare access back too.
  window.addEventListener("pagehide", () => live.abandon((url, body) => navigator.sendBeacon(url, body)));
  return live;
}

const backend: CloudflareBackend = IS_PREVIEW ? previewBackend : liveBackend();

/** Page memory only: never stored, logged or sent by this file. */
let password = "";

const listeners = new Map<string, Set<(event: { payload: never }) => void>>();

function emit(event: string, payload: unknown): void {
  for (const handler of listeners.get(event) ?? []) handler({ payload: payload as never });
}

async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Older browsers, and pages not served over https.
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;opacity:0";
    document.body.append(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    if (!copied) throw new Error("copy failed");
  }
}

function openExternal(url: string): void {
  if (url.startsWith("mailto:")) window.location.href = url;
  else window.open(url, "_blank", "noopener,noreferrer");
}

type Handler = (args: Record<string, unknown>) => unknown;

const commands: Record<string, Handler> = {
  set_locale: () => undefined,
  get_app_state: () => ({ mode: "setup", dryRun: false }),

  check_password: (a) => checkPassword(String(a.password)),
  generate_password: () => generatePassword(),
  submit_password: (a) => {
    const trimmed = String(a.password).trim();
    if (trimmed.length < MIN_PASSWORD_LENGTH) {
      throw w("error.shortPassword", { count: String(MIN_PASSWORD_LENGTH) });
    }
    password = trimmed;
  },

  connect_cloudflare: () => backend.signIn(),
  cancel_sign_in: () => cancelSignIn(),
  start_provisioning: async (a) => {
    const details = await backend.provision(
      { accountId: String(a.accountId), teamMode: a.teamMode === true, password },
      (step: ProvisionStep) => emit("setup-progress", step),
    );
    password = "";
    return details;
  },
  discover_brains: (a) => backend.discover(String(a.accountId)),
  connect_existing: (a) => backend.connectExisting(String(a.address), String(a.password)),
  get_connection_details: () => {
    const connection = backend.connection();
    if (!connection) throw w("error.notConnected");
    return connection;
  },
  validate_brain_address: (a) => backend.resettableAddress(String(a.address)),
  // Same names and answers as the desktop core. A page has none of the three
  // places on a computer that `RotateOutcome` reports, so none can have failed.
  rotate_password: async (a) => {
    await backend.resetPassword(String(a.address), String(a.newPassword), (step: ResetStep) => emit("setup-progress", step));
    return { keychain: true, cliConfig: null, dashboard: true };
  },
  recheck_password: async (a) => {
    try {
      await backend.connectExisting(String(a.address), String(a.password));
      return true;
    } catch (error) {
      if ((error as { errorKey?: unknown }).errorKey === "ErrorWrongPassword") return false;
      throw error;
    }
  },
  set_team_mode: (a) => backend.setTeamMode(a.teamMode === true),

  copy_text: (a) => copyText(String(a.text)),
  open_external: (a) => openExternal(String(a.url)),
  open_dashboard: () => {
    const url = backend.dashboardUrl();
    if (url) openExternal(panelUrl(url));
    else announce("preview.noDashboard");
  },
};

export const invoke: Platform["invoke"] = async <T>(
  command: string,
  args: Record<string, unknown> = {},
): Promise<T> => {
  const run = commands[command];
  if (!run) throw new Error(`"${command}" is only available in the desktop app.`);
  return (await run(args)) as T;
};

export const listen: Platform["listen"] = async (event, handler) => {
  const set = listeners.get(event) ?? new Set();
  listeners.set(event, set);
  set.add(handler as never);
  return () => void set.delete(handler as never);
};

export const setWindowTitle: Platform["setWindowTitle"] = async (title) => {
  document.title = title;
};
