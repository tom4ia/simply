// Entry point of the web target. The preview bar goes up before the first
// screen, so there is no moment where the page looks like a real install.
import "../style.css";
import "./theme.css";
import { initI18n } from "../i18n";
import { IS_PREVIEW } from "../platform";
import { mountPreviewBar } from "../platform/preview";
import { mountLanguageSwitch } from "./language";

// The site's first address. The bridge answers only the current one, so an old
// link has to move over before anything starts.
const OLD_HOST = "onboarding.mempal-bc4.pages.dev";
const SITE = "https://app.heysimply.ai";

if (window.location.hostname === OLD_HOST) {
  const { pathname, search, hash } = window.location;
  window.location.replace(`${SITE}${pathname}${search}${hash}`);
} else {
  initI18n();
  if (IS_PREVIEW) mountPreviewBar();
  mountLanguageSwitch();
  void import("../main");
}
