// Entry point of the web target. The preview bar goes up before the first
// screen, so there is no moment where the page looks like a real install.
import "../style.css";
import "./theme.css";
import { IS_PREVIEW } from "../platform";
import { mountPreviewBar } from "../platform/preview";

if (IS_PREVIEW) mountPreviewBar();
void import("../main");
