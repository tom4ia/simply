// Where Cloudflare sends the sign-in window back. It hands the answer to the
// setup page, over a channel only this site can read, and closes.
import { CALLBACK_CHANNEL, readCallback } from "../cloudflare/oauth";

const answer = readCallback(window.location.search);
// Take the one-time code out of the address bar and history.
window.history.replaceState(null, "", window.location.pathname);
const channel = new BroadcastChannel(CALLBACK_CHANNEL);
channel.postMessage(answer);
channel.close();
document.querySelector("#message")!.textContent = answer.error
  ? "Sign-in was not completed. You can close this window and go back to Mempal."
  : "You're signed in. You can close this window and go back to Mempal.";
window.setTimeout(() => window.close(), 300);
