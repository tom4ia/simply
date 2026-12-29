/**
 * The value strip: three facts under each setup screen that asks for something
 * (how long, how much, whose account).
 *
 * Plain data and one lookup, no DOM, so `test/unit/valuePanel.test.ts` can
 * check it without a webview. `main.ts` renders it.
 */
import type { IconName } from "./icons";
import type { ScreenName } from "./steps";

/**
 * Whether a screen shows the strip. `false` means the screen is busy, finished,
 * or not onboarding at all.
 */
export const SCREEN_STATS: Record<ScreenName, boolean> = {
  // Creating a new brain.
  welcome: true,
  audience: true,
  password: true,
  cloudflare: true,
  cloudflareWaiting: true,
  accountPickerProvision: true,
  progress: false,
  progressFailed: false,
  existingBrainGuard: true,
  resourceConflictGuard: true,
  // Connecting to a brain that already exists.
  connectExisting: true,
  searching: true,
  accountPickerDiscover: true,
  brainPicker: true,
  unlockBrain: true,
  manualEntry: true,
  memberTokenHelp: true,
  existingTeam: true,
  // Shared close.
  tools: true,
  details: false,
  // Not onboarding.
  workerUpdate: false,
  rotation: false,
  stalePassword: false,
};

/**
 * The stat line under the task, in the order it reads.
 *
 * Three keys rather than one sentence: the separator between them is drawn by
 * CSS, so a locale can translate each fact without also having to reproduce
 * the punctuation between them.
 */
export const STAT_KEYS: readonly `value.${string}`[] = [
  "value.statSetup",
  "value.statCost",
  "value.statData",
];

/**
 * One Lucide mark per fact, so the strip reads as three answers rather than as
 * a sentence that has lost its commas. Each mark restates its own fact and
 * nothing else: a clock for how long, a tick for the price, a shield for whose
 * account it lands in.
 */
export const STAT_ICONS: Record<(typeof STAT_KEYS)[number], IconName> = {
  "value.statSetup": "clock",
  "value.statCost": "check",
  "value.statData": "shieldCheck",
};

/** The web target keeps the facts to the screens where someone is still deciding. */
const WEB_STAT_SCREENS: readonly ScreenName[] = ["welcome", "audience", "cloudflare"];

/** Whether a screen draws the strip on this host. */
export function hasStats(screen: ScreenName, web = false): boolean {
  return web ? WEB_STAT_SCREENS.includes(screen) : SCREEN_STATS[screen];
}
