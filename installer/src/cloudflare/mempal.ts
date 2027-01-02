/**
 * Calls to an installed simply memory. They go straight from this page to the user's
 * own Worker, which allows any origin (src/lib/http.ts), and never through the
 * bridge. A port of the probes in src-tauri/src/cf/api.rs.
 */
import { w } from "../i18n/web-text";
import { WORKER_NAMES } from "./names";

type Fetch = typeof fetch;

const bearer = (password: string) => ({ Authorization: `Bearer ${password}` });
const readJson = async (response: Response) =>
  ((await response.json().catch(() => null)) ?? {}) as Record<string, unknown>;

/** "waiting" covers everything a brand-new address does before it settles. */
export type Answer = "ok" | "refused" | "waiting" | "failed";

export async function checkHealth(fetchImpl: Fetch, url: string, password: string): Promise<Answer> {
  try {
    const response = await fetchImpl(`${url}/health`, { headers: bearer(password), signal: AbortSignal.timeout(20_000) });
    if (response.status === 401) return "refused";
    if (!response.ok) return "waiting";
    const body = await readJson(response);
    return body.ok === true && (body.vectorize as { ok?: unknown } | undefined)?.ok === true ? "ok" : "waiting";
  } catch {
    return "waiting";
  }
}

/** Whether it is using the search model stored for it, so the first memory is saved with the right one. */
export async function checkSearchModel(fetchImpl: Fetch, url: string, password: string, model: string): Promise<Answer> {
  try {
    const response = await fetchImpl(`${url}/config`, { headers: bearer(password), signal: AbortSignal.timeout(20_000) });
    if (!response.ok) return "waiting";
    const { config } = await readJson(response);
    return (config as { EMBEDDING_MODEL?: unknown } | undefined)?.EMBEDDING_MODEL === model ? "ok" : "waiting";
  } catch {
    return "waiting";
  }
}

/** One real write. A duplicate counts: the Worker is clearly working. */
export async function checkCapture(fetchImpl: Fetch, url: string, password: string): Promise<Answer> {
  try {
    const response = await fetchImpl(`${url}/capture`, {
      method: "POST",
      headers: { ...bearer(password), "Content-Type": "application/json" },
      body: JSON.stringify({ content: "simply setup complete", source: "installer" }),
      signal: AbortSignal.timeout(30_000),
    });
    if (response.status === 401) return "refused";
    if (!response.ok) return "failed";
    const body = await readJson(response);
    return body.ok === true || body.duplicate === true ? "ok" : "failed";
  } catch {
    return "waiting";
  }
}

/** Turns team mode on, so the dashboard shows Team before anyone is invited. */
export async function turnOnTeamMode(fetchImpl: Fetch, url: string, password: string): Promise<boolean> {
  try {
    const response = await fetchImpl(`${url}/config`, {
      method: "PATCH",
      headers: { ...bearer(password), "Content-Type": "application/json" },
      body: JSON.stringify({ TEAM_MODE: "on" }),
      signal: AbortSignal.timeout(20_000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export type ExistingAnswer = "valid" | "wrongPassword" | "notAMempal" | "unreachable";

/** `/count` is for simply memories older than `/health`. */
export async function probeExisting(fetchImpl: Fetch, url: string, password: string): Promise<ExistingAnswer> {
  try {
    for (const [path, key] of [["/health", "vectorize"], ["/count", "count"]]) {
      const response = await fetchImpl(`${url}${path}`, { headers: bearer(password), signal: AbortSignal.timeout(20_000) });
      if (response.status === 401) return "wrongPassword";
      if (response.ok && key in (await readJson(response))) return "valid";
    }
    return "notAMempal";
  } catch {
    return "unreachable";
  }
}

const RESETTABLE = new RegExp(`^https://(?:${WORKER_NAMES.join("|")})\\.[a-z0-9-]+\\.workers\\.dev$`);

/**
 * The address of a simply memory whose password this page can replace. The bridge only
 * reaches the Worker names the installer uses, so any other address gets the
 * steps for doing it by hand. Throws the message to show.
 */
export function resettableAddress(input: string): string {
  const url = normalizeAddress(input);
  if (RESETTABLE.test(url)) return url;
  throw w("error.notResettable");
}

/** Whatever was pasted, as `https://host`. Throws the message to show. */
export function normalizeAddress(input: string): string {
  const bad = w("error.badAddress");
  const text = input.trim();
  if (!text) throw bad;
  let url: URL;
  try {
    url = new URL(text.includes("://") ? text : `https://${text}`);
  } catch {
    throw bad;
  }
  if (url.protocol === "http:") {
    throw w("error.http");
  }
  if (url.protocol !== "https:" || url.username || url.password || !url.hostname) throw bad;
  return url.origin;
}
