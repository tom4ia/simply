/**
 * The Worker names this site knows, which are also the first part of a simply
 * memory's address. The bridge relays calls for these two and no other.
 *
 * Only the Worker was renamed. Its database, index and key-value store keep
 * their first names (wrangler.jsonc, KV_TITLE), which nobody sees in an address.
 */
export const WORKER_NAME = "simply";
/** What installs made before the rename are called, and will always be. */
export const FIRST_WORKER_NAME = "mempal";

export const WORKER_NAMES = [WORKER_NAME, FIRST_WORKER_NAME] as const;
export type WorkerName = (typeof WORKER_NAMES)[number];
