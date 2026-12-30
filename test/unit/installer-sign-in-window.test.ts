/** Each Cloudflare sign-in starts from nothing, so changing accounts never continues the one before. */
import { afterEach, expect, it, vi } from "vitest";

// Loaded by name: a typed import would pull browser types into the root typecheck.
const load = () => import(`../../installer/src/cloudflare/${"popup"}.ts`);

const CONFIG = { clientId: "client-1", scopes: "account:read", redirectUri: "https://install.example/oauth/callback" };

afterEach(() => vi.unstubAllGlobals());

it("uses a new state and a new secret every time, and ignores the answer to an earlier one", async () => {
  const opened: URL[] = [];
  const channels: { onmessage?: (event: { data: unknown }) => void }[] = [];
  vi.stubGlobal("window", {
    setTimeout,
    clearTimeout,
    open: () => ({ opener: null, close: () => undefined, location: { replace: (url: string) => opened.push(new URL(url)) } }),
  });
  vi.stubGlobal("BroadcastChannel", class {
    onmessage?: (event: { data: unknown }) => void;
    constructor() { channels.push(this); }
    close() {}
  });
  const { signInWindow } = await load();
  const param = (index: number, name: string) => opened[index].searchParams.get(name);
  const answer = (index: number, state: string | null, code: string) =>
    channels[index].onmessage!({ data: { state, code, error: null } });

  const first = signInWindow(CONFIG);
  await vi.waitFor(() => expect(opened).toHaveLength(1));
  answer(0, param(0, "state"), "first-code");
  const one = await first;

  const second = signInWindow(CONFIG);
  await vi.waitFor(() => expect(opened).toHaveLength(2));
  answer(1, param(0, "state"), "first-code");
  answer(1, param(1, "state"), "second-code");
  const two = await second;

  expect(two.code).toBe("second-code");
  expect(two.verifier).not.toBe(one.verifier);
  expect(param(1, "state")).not.toBe(param(0, "state"));
  expect(param(1, "code_challenge")).not.toBe(param(0, "code_challenge"));
});
