/**
 * The search a new install starts with. Shared with the bridge, which relays
 * exactly these settings and nothing else into a key-value store.
 *
 * The Worker's own defaults stay on the English model, because every install
 * that never stored a model relies on them. A new one stores its model before
 * its Worker exists, so no memory is ever written with the other one and a later
 * redeploy cannot switch it.
 */
export const NEW_INSTALL_SEARCH = {
  dimensions: 1024,
  settings: {
    EMBEDDING_MODEL: "@cf/baai/bge-m3",
    EMBEDDING_DIM: 1024,
    // Scores run a little lower than the English model's, which uses 0.67.
    STANDING_THRESHOLD: 0.65,
  },
} as const;

/** Where the Worker keeps its settings (CONFIG_KEY in src/config.ts). */
export const SETTINGS_KEY = "config:overrides";
export const SETTINGS_BODY = JSON.stringify(NEW_INSTALL_SEARCH.settings);
