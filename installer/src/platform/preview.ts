/**
 * PREVIEW STUB. It installs nothing and makes no network request: every
 * account, address and progress step below is made up so the screens can be
 * reviewed in a browser.
 *
 * `?preview=` picks an outcome that is otherwise unreachable without a real
 * account: `one-account`, `sign-in-error`, `failed`, `conflict`, `existing`,
 * `reset-failed`, `reset-unsure`. The last two start like `existing`.
 */
import { LOCALE_CHANGE_EVENT } from "../i18n/locale";
import { w, type WebKey } from "../i18n/web-text";
import type { CloudflareBackend, InstallDetails, ProvisionStep } from "./backend";

// example.com is reserved, so a sample link can never reach somebody's Worker.
const SAMPLE_URL = "https://simply.example.com";

const scenario = new URLSearchParams(window.location.search).get("preview");
const wait = (ms: number) => new Promise<void>((done) => window.setTimeout(done, ms));

const sampleDetails = (teamMode: boolean): InstallDetails => ({
  workerUrl: SAMPLE_URL,
  mcpUrl: `${SAMPLE_URL}/mcp`,
  teamMode,
});

let bar: HTMLElement | undefined;
let resetTimer: number | undefined;
let says: WebKey = "preview.bar";

function say(key: WebKey): void {
  says = key;
  if (bar) bar.textContent = w(key);
}

/** The bar that is on every screen for as long as this stub is in use. */
export function mountPreviewBar(): void {
  bar = document.createElement("div");
  bar.className = "preview-bar";
  bar.setAttribute("role", "status");
  say("preview.bar");
  document.body.prepend(bar);
  window.addEventListener(LOCALE_CHANGE_EVENT, () => say(says));
}

/** Says something in the bar for a moment, then puts the notice back. */
export function announce(message: WebKey): void {
  window.clearTimeout(resetTimer);
  say(message);
  resetTimer = window.setTimeout(() => say("preview.bar"), 5000);
}

export const previewBackend: CloudflareBackend = {
  async signIn() {
    await wait(1800);
    if (scenario === "sign-in-error") {
      throw w("error.denied");
    }
    const accounts = [
      { id: "sample-1", name: w("preview.account", { n: "1" }) },
      { id: "sample-2", name: w("preview.account", { n: "2" }) },
    ];
    return scenario === "one-account" ? accounts.slice(0, 1) : accounts;
  },

  async provision({ teamMode }, onStep) {
    if (scenario === "existing" || scenario?.startsWith("reset-")) {
      throw {
        kind: "existingBrainFound",
        errorKey: "GuardExistingBrain",
        message: w("error.existing"),
        url: SAMPLE_URL,
      };
    }
    if (scenario === "conflict") {
      throw {
        kind: "resourceNameConflict",
        errorKey: "GuardNameConflict",
        message: w("error.conflict", { resource: w("resource.webApp") }),
        resourceKind: "webApp",
      };
    }
    const steps: ProvisionStep["step"][] = ["space", "memory", "recall", "finish"];
    for (const step of steps) {
      onStep({ step, status: "running" });
      await wait(1200);
      if (scenario === "failed" && step === "recall") {
        onStep({ step, status: "error" });
        throw {
          kind: "provisioningFailed",
          errorKey: "ErrorProvisioningDetail",
          message: w("preview.stopped"),
        };
      }
      onStep({ step, status: "done" });
    }
    await wait(500);
    return sampleDetails(teamMode);
  },

  async discover() {
    await wait(1200);
    return [{ name: "simply", url: SAMPLE_URL }];
  },

  // The address and password are ignored on purpose, so a real one typed here
  // by mistake goes nowhere.
  async connectExisting() {
    await wait(600);
    return sampleDetails(false);
  },

  // Nothing typed is refused, as in the real one, so the search screens show too.
  resettableAddress(address) {
    if (!address.trim()) throw w("preview.enterAddress");
    return SAMPLE_URL;
  },

  async resetPassword(_address, _password, onStep) {
    onStep({ step: "secret", status: "running" });
    await wait(1200);
    if (scenario === "reset-failed") {
      onStep({ step: "secret", status: "error" });
      throw { stage: "notSent", detail: w("preview.notAllowed") };
    }
    onStep({ step: "secret", status: "done" });
    onStep({ step: "confirm", status: "running" });
    await wait(1800);
    if (scenario === "reset-unsure") {
      onStep({ step: "confirm", status: "error" });
      throw { stage: "unconfirmed", detail: w("error.notAccepted") };
    }
    onStep({ step: "confirm", status: "done" });
  },

  connection: () => sampleDetails(false),

  async setTeamMode() {},

  dashboardUrl: () => null,
};
