/**
 * What a browser install needs from Cloudflare. Two implementations: the real
 * one (`../cloudflare/backend.ts`) and the preview stub (`preview.ts`).
 * `web.ts` picks one at build time; the screens do not change.
 */
export interface Account {
  id: string;
  name: string;
}

export interface ProvisionStep {
  step: "space" | "memory" | "recall" | "finish";
  status: "running" | "done" | "error";
}

/** The rows of the password-reset checklist (`ROTATION_STEP_IDS`, minus this computer's). */
export interface ResetStep {
  step: "secret" | "confirm";
  status: "running" | "done" | "error";
}

export interface InstallDetails {
  workerUrl: string;
  mcpUrl: string;
  teamMode: boolean;
}

export interface ProvisionRequest {
  accountId: string;
  teamMode: boolean;
  /** Becomes the new simply memory's secret. Must not be stored or logged. */
  password: string;
}

export interface CloudflareBackend {
  signIn(): Promise<Account[]>;
  /**
   * Rejects with a string, or with one of the tagged errors `main.ts` draws
   * its guard screens from (`existingBrainFound`, `resourceNameConflict`,
   * `provisioningFailed`).
   */
  provision(
    request: ProvisionRequest,
    onStep: (step: ProvisionStep) => void,
  ): Promise<InstallDetails>;
  discover(accountId: string): Promise<{ name: string; url: string }[]>;
  connectExisting(address: string, password: string): Promise<InstallDetails>;
  /** The address as `resetPassword` takes it. Throws the message to show. */
  resettableAddress(address: string): string;
  /**
   * Sets a new password on a simply memory in the signed-in account, and waits until it
   * works. Rejects with the `RotateError` shape of `rotation-state.ts`.
   */
  resetPassword(address: string, password: string, onStep: (step: ResetStep) => void): Promise<void>;
  /** The simply memory just connected or reset, or null. */
  connection(): InstallDetails | null;
  /** Turns team mode on for the simply memory just connected. */
  setTeamMode(teamMode: boolean): Promise<void>;
  /** The installed dashboard, or null when there is none to open. */
  dashboardUrl(): string | null;
}
