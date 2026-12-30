// The page's side of the language: its address, its storage, its `lang`.
import { asWebLocale, pickWebLocale, setCurrentLocale } from "./locale";
import type { Locale } from "./types";

const LOCALE_STORAGE_KEY = "sb-locale";

export function useLocale(locale: Locale): void {
  setCurrentLocale(locale);
  document.documentElement.lang = locale;
}

export function saveLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    /* private mode / unavailable */
  }
}

export function savedLocale(): string | null {
  try {
    return localStorage.getItem(LOCALE_STORAGE_KEY);
  } catch {
    return null;
  }
}

/** `hint` stands in for the saved choice where storage is off. */
export function startWebLocale(hint: string | null = null): void {
  const { search } = window.location;
  const locale = pickWebLocale(search, asWebLocale(savedLocale()) ?? hint, navigator.language);
  useLocale(locale);
  // Kept for the sign-in window, whose address cannot carry it.
  if (asWebLocale(new URLSearchParams(search).get("lang"))) saveLocale(locale);
}

/** So a reload keeps the choice: over the link that opened the page, and where storage is off. */
export function keepLocaleInAddress(locale: Locale): void {
  const url = new URL(window.location.href);
  url.searchParams.set("lang", locale);
  window.history.replaceState(window.history.state, "", url);
}
