/**
 * What a browser install needs from Cloudflare, and the seam a real one plugs
 * into: implement this interface, use it in `web.ts`, and set `IS_PREVIEW` to
 * false. The screens do not change.
 *
 * A real `signIn` is an OAuth + PKCE redirect. The page unloads, so that
 * implementation also has to restore the wizard on return, and ask for the
 * password again rather than store it.
 */
export interface Account {
  id: string;
  name: string;
}

export interface ProvisionStep {
  step: "space" | "memory" | "recall" | "finish";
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
  /** Becomes the new Mempal's secret. Must not be stored or logged. */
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
  /** The installed dashboard, or null when there is none to open. */
  dashboardUrl(): string | null;
}
