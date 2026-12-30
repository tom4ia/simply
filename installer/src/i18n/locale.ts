// Which language is showing. Imports nothing but types and touches no browser
// API: the Cloudflare files need it without the rest of the app, and so do the
// tests. What reads the page is in `locale-page.ts`.
import type { Locale } from "./types";

export const LOCALE_CHANGE_EVENT = "sb-locale-change";

type WebLocale = "en" | "es";
export const asWebLocale = (value: unknown): WebLocale | null => (value === "en" || value === "es" ? value : null);

let currentLocale: Locale = "en";

export function getLocale(): Locale {
  return currentLocale;
}

export function setCurrentLocale(locale: Locale): void {
  currentLocale = locale;
}

/** The address, then the saved choice, then the browser, else English. */
export function pickWebLocale(search: string, saved: string | null, browser = ""): WebLocale {
  return (
    asWebLocale(new URLSearchParams(search).get("lang")) ??
    asWebLocale(saved) ??
    (/^es\b/i.test(browser) ? "es" : "en")
  );
}

// An error arrives as finished text and stays on screen. This is how it follows
// a change of language: every text given out remembers how to say itself again.
const spoken = new Map<string, () => string>();

export function fill(raw: string, params: Record<string, string>): string {
  return raw.replace(/\{(\w+)\}/g, (_, key: string) => params[key] ?? `{${key}}`);
}

export function remember(text: string, again: () => string): string {
  spoken.set(text, again);
  return text;
}

/** The same text in the language showing now. Text from elsewhere comes back as it is. */
export function inCurrentLanguage(text: string): string {
  return spoken.get(text)?.() ?? text;
}
