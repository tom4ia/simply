// The ES / EN switch, as on the landing page. It sits outside `#app`, so a
// redraw does not take the keyboard's place away from it.
import { setLocale } from "../i18n";
import { LOCALE_CHANGE_EVENT, getLocale } from "../i18n/locale";
import { w } from "../i18n/web-text";
import { h } from "../shared";

const LANGUAGES = [
  { locale: "es", short: "ES", name: "Español" },
  { locale: "en", short: "EN", name: "English" },
] as const;

let group: HTMLElement | undefined;

export function mountLanguageSwitch(): void {
  const buttons = LANGUAGES.map(({ locale, short, name }) => {
    const button = h("button", { type: "button", lang: locale, "aria-label": name }, [short]);
    button.addEventListener("click", () => {
      setLocale(locale);
      // Some screens put the cursor in a field as they are drawn.
      button.focus({ preventScroll: true });
    });
    return button;
  });
  const update = () => {
    group!.setAttribute("aria-label", w("language.label"));
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(LANGUAGES[i].locale === getLocale())));
  };
  group = h("div", { class: "lang", role: "group" }, buttons);
  update();
  window.addEventListener(LOCALE_CHANGE_EVENT, update);
  document.querySelector("#app")!.before(group);
}

/** Off while an answer is on its way that will draw the next screen by itself. */
export function lockLanguage(locked: boolean): void {
  for (const button of group?.querySelectorAll("button") ?? []) button.disabled = locked;
}
