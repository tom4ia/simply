// Spanish for the web target. `es.ts` stays free of the host adapter, so a test
// can read it; the lines that depend on the build or the browser are added here.
import { IS_PREVIEW } from "../platform";
import { es } from "./es";
import type { Messages } from "./types";
import { webTextEs } from "./web-text-es";

const cloudflare = {
  ...es.cloudflare,
  // A browser cannot always tell that the Cloudflare window was closed.
  waitingLede: `${es.cloudflare.waitingLede} Si cerraste la ventana de Cloudflare, vuelve atrás e inicia sesión de nuevo.`,
};

export const webEs: Messages = IS_PREVIEW
  ? { ...es, cloudflare, password: { ...es.password, footnote: webTextEs["preview.password"] } }
  : { ...es, cloudflare };
