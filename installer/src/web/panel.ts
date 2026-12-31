/** Where the hosted dashboard lives. It runs in the browser and calls the person's own Worker. */
const PANEL = "https://heysimply.ai/panel/";

/** The only addresses the panel accepts; the same rule as public/js/hosted.js. */
export const PANEL_ADDRESS = /^https:\/\/(?:simply|mempal)\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.workers\.dev$/;

/**
 * The link to a simply memory's dashboard. The address goes in the fragment,
 * which browsers never send to a server. Any other address (a custom domain)
 * opens the dashboard its own Worker serves.
 */
export const panelUrl = (workerUrl: string): string =>
  PANEL_ADDRESS.test(workerUrl) ? `${PANEL}#address=${encodeURIComponent(workerUrl)}` : workerUrl;
