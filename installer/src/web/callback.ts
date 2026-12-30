// Where Cloudflare sends the sign-in window back. It hands the answer to the
// setup page, over a channel only this site can read, and closes.
import { CALLBACK_CHANNEL, readCallback } from "../cloudflare/oauth";
import { startWebLocale } from "../i18n/locale-page";
import { w } from "../i18n/web-text";

const answer = readCallback(window.location.search);
// Take the one-time code out of the address bar and history.
window.history.replaceState(null, "", window.location.pathname);
const channel = new BroadcastChannel(CALLBACK_CHANNEL);
channel.postMessage(answer);
channel.close();
// The setup page puts its language at the end of `state` (popup.ts).
startWebLocale(answer.state?.split(".")[1]);
document.querySelector("#message")!.textContent = w(answer.error ? "callback.denied" : "callback.done");
window.setTimeout(() => window.close(), 300);
