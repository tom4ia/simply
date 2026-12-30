import { en } from "./en";
import { it } from "./it";
import type { Locale, Messages } from "./types";
import { IS_WEB, invoke } from "../platform";
import { LOCALE_CHANGE_EVENT, fill, getLocale, inCurrentLanguage, remember } from "./locale";
import { keepLocaleInAddress, saveLocale, savedLocale, startWebLocale, useLocale } from "./locale-page";
import { webEn } from "./web-en";
import { webEs } from "./web-es";

export { LOCALE_CHANGE_EVENT, getLocale, inCurrentLanguage };

// The desktop app has no Spanish yet: `es` is there only to complete the type.
const catalogs: Record<Locale, Messages> = IS_WEB
  ? { en: webEn, es: webEs, it: webEn }
  : { en, it, es: en };

function syncLocaleToRust(locale: Locale): void {
  void invoke("set_locale", { locale }).catch(() => {
    /* not running inside Tauri during dev in browser */
  });
}

function readStoredLocale(): Locale {
  const stored = savedLocale();
  if (stored === "en" || stored === "it") return stored;
  const nav = navigator.language?.toLowerCase() ?? "";
  if (nav.startsWith("it")) return "it";
  return "en";
}

export function initI18n(): Locale {
  if (IS_WEB) startWebLocale();
  else useLocale(readStoredLocale());
  syncLocaleToRust(getLocale());
  return getLocale();
}

export function setLocale(locale: Locale): void {
  if (locale === getLocale()) return;
  useLocale(locale);
  saveLocale(locale);
  if (IS_WEB) keepLocaleInAddress(locale);
  syncLocaleToRust(locale);
  window.dispatchEvent(new CustomEvent(LOCALE_CHANGE_EVENT, { detail: locale }));
}

export type Path = keyof Messages | `${keyof Messages}.${string}`;

function resolve(path: string, messages: Messages): string | undefined {
  const parts = path.split(".");
  let node: unknown = messages;
  for (const part of parts) {
    if (node == null || typeof node !== "object") return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : undefined;
}

/** Translate a dotted key. Optional `{name}` placeholders in the string. */
export function t(path: Path, params?: Record<string, string>): string {
  const raw =
    resolve(path, catalogs[getLocale()]) ??
    resolve(path, catalogs.en) ??
    path;
  return remember(params ? fill(raw, params) : raw, () => t(path, params));
}

export function settingsSection(onChange?: () => void): HTMLElement {
  const select = document.createElement("select");
  select.className = "locale-select";
  for (const opt of [
    { value: "en" as Locale, label: t("settings.english") },
    { value: "it" as Locale, label: t("settings.italian") },
  ]) {
    const o = document.createElement("option");
    o.value = opt.value;
    o.textContent = opt.label;
    select.append(o);
  }
  select.value = getLocale();
  select.addEventListener("change", () => {
    setLocale(select.value as Locale);
    onChange?.();
  });

  const label = document.createElement("div");
  label.className = "url-label";
  label.textContent = t("settings.language");

  const desc = document.createElement("div");
  desc.className = "url-desc";
  desc.textContent = t("settings.languageDesc");

  const card = document.createElement("div");
  card.className = "card settings-card";
  const title = document.createElement("div");
  title.className = "url-label";
  title.textContent = t("settings.title");
  card.append(title, desc, label, select);
  return card;
}
