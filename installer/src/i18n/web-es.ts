// Spanish for the web target. `es.ts` stays free of the host adapter, so a test
// can read it; the one line that depends on the build is added here.
import { IS_PREVIEW } from "../platform";
import { es } from "./es";
import type { Messages } from "./types";
import { webTextEs } from "./web-text-es";

export const webEs: Messages = IS_PREVIEW
  ? { ...es, password: { ...es.password, footnote: webTextEs["preview.password"] } }
  : es;
