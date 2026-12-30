import { w } from "../i18n/web-text";

/** The Worker this site installs, packed by scripts/bundle-web-worker.mjs. */
export interface WorkerManifest {
  /** The desktop app's Worker name. This site uses WORKER_NAME (names.ts). */
  scriptName: string;
  compatibilityDate: string;
  compatibilityFlags: string[];
  vars: Record<string, string>;
  cron: string[];
  d1Binding: string;
  d1Name: string;
  vectorizeBinding: string;
  vectorizeName: string;
  /** The desktop app's index size. This site creates NEW_INSTALL_SEARCH's (search.ts). */
  vectorizeDimensions: number;
  vectorizeMetric: string;
  kvBinding: string;
  aiBinding: string;
  rateLimits: { name: string; namespace_id: string; simple: unknown }[];
}

export interface AssetFile {
  path: string;
  hash: string;
  size: number;
  mime: string;
  base64: string;
}

export interface WorkerBundle {
  manifest: WorkerManifest;
  assets: AssetFile[];
  code: string;
}

export async function loadBundle(fetchImpl: typeof fetch): Promise<WorkerBundle> {
  const [packed, code] = await Promise.all([fetchImpl("/worker/bundle.json"), fetchImpl("/worker/worker.js")]);
  if (!packed.ok || !code.ok) throw new Error(w("error.downloadMissing"));
  return { ...((await packed.json()) as Omit<WorkerBundle, "code">), code: await code.text() };
}
