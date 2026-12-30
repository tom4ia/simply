/**
 * PREVIEW STUB. It installs nothing and makes no network request: every
 * account, address and progress step below is made up so the screens can be
 * reviewed in a browser.
 *
 * `?preview=` picks an outcome that is otherwise unreachable without a real
 * account: `one-account`, `sign-in-error`, `failed`, `conflict`, `existing`,
 * `reset-failed`, `reset-unsure`. The last two start like `existing`.
 */
import type { CloudflareBackend, InstallDetails, ProvisionStep } from "./backend";

const NOTICE = "Preview: nothing is installed";
// example.com is reserved, so a sample link can never reach somebody's Worker.
const SAMPLE_URL = "https://mempal.example.com";

const scenario = new URLSearchParams(window.location.search).get("preview");
const wait = (ms: number) => new Promise<void>((done) => window.setTimeout(done, ms));

const sampleDetails = (teamMode: boolean): InstallDetails => ({
  workerUrl: SAMPLE_URL,
  mcpUrl: `${SAMPLE_URL}/mcp`,
  teamMode,
});

let bar: HTMLElement | undefined;
let resetTimer: number | undefined;

/** The bar that is on every screen for as long as this stub is in use. */
export function mountPreviewBar(): void {
  bar = document.createElement("div");
  bar.className = "preview-bar";
  bar.setAttribute("role", "status");
  bar.textContent = NOTICE;
  document.body.prepend(bar);
}

/** Says something in the bar for a moment, then puts the notice back. */
export function announce(message: string): void {
  if (!bar) return;
  window.clearTimeout(resetTimer);
  bar.textContent = message;
  resetTimer = window.setTimeout(() => {
    if (bar) bar.textContent = NOTICE;
  }, 5000);
}

export const previewBackend: CloudflareBackend = {
  async signIn() {
    await wait(1800);
    if (scenario === "sign-in-error") {
      throw "Cloudflare sign-in was not completed. Try again.";
    }
    const accounts = [
      { id: "sample-1", name: "Sample account 1" },
      { id: "sample-2", name: "Sample account 2" },
    ];
    return scenario === "one-account" ? accounts.slice(0, 1) : accounts;
  },

  async provision({ teamMode }, onStep) {
    if (scenario === "existing" || scenario?.startsWith("reset-")) {
      throw {
        kind: "existingBrainFound",
        errorKey: "GuardExistingBrain",
        message:
          "We found your existing simply memory. Connect to it with its password or a team sign-in token.",
        url: SAMPLE_URL,
      };
    }
    if (scenario === "conflict") {
      throw {
        kind: "resourceNameConflict",
        errorKey: "GuardNameConflict",
        message:
          "This Cloudflare account already contains a web app with the name this installer needs. Nothing was changed. Choose another account or go back.",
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
          message: "Setup stopped while creating your simply memory. Try again.",
        };
      }
      onStep({ step, status: "done" });
    }
    await wait(500);
    return sampleDetails(teamMode);
  },

  async discover() {
    await wait(1200);
    return [{ name: "mempal", url: SAMPLE_URL }];
  },

  // The address and password are ignored on purpose, so a real one typed here
  // by mistake goes nowhere.
  async connectExisting() {
    await wait(600);
    return sampleDetails(false);
  },

  // Nothing typed is refused, as in the real one, so the search screens show too.
  resettableAddress(address) {
    if (!address.trim()) throw "Enter your simply memory's address.";
    return SAMPLE_URL;
  },

  async resetPassword(_address, _password, onStep) {
    onStep({ step: "secret", status: "running" });
    await wait(1200);
    if (scenario === "reset-failed") {
      onStep({ step: "secret", status: "error" });
      throw { stage: "notSent", detail: "Cloudflare did not allow the change." };
    }
    onStep({ step: "secret", status: "done" });
    onStep({ step: "confirm", status: "running" });
    await wait(1800);
    if (scenario === "reset-unsure") {
      onStep({ step: "confirm", status: "error" });
      throw { stage: "unconfirmed", detail: "Your simply memory has not accepted the new password yet." };
    }
    onStep({ step: "confirm", status: "done" });
  },

  connection: () => sampleDetails(false),

  async setTeamMode() {},

  dashboardUrl: () => null,
};
