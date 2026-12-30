// Entry point of the web target. The preview bar goes up before the first
// screen, so there is no moment where the page looks like a real install.
import "../style.css";
import "./theme.css";
import { initI18n } from "../i18n";
import { IS_PREVIEW } from "../platform";
import { mountPreviewBar } from "../platform/preview";
import { mountLanguageSwitch } from "./language";

initI18n();
if (IS_PREVIEW) mountPreviewBar();
mountLanguageSwitch();
void import("../main");
