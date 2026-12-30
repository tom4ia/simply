// The Cloudflare sign-in, in its own window. The setup page stays open, so the
// password and the sign-in secrets live in page memory and are never stored.
import {
  CALLBACK_CHANNEL,
  authorizeUrl,
  challengeFor,
  codeFrom,
  randomToken,
  type CallbackMessage,
  type OAuthConfig,
} from "./oauth";
import { getLocale } from "../i18n/locale";
import { w } from "../i18n/web-text";

const TIMEOUT_MS = 10 * 60 * 1000;

let abandon: (() => void) | undefined;

/** Stops waiting. Cloudflare's pages can hide that their window was closed, so the user says so. */
export function cancelSignIn(): void {
  abandon?.();
}

/** Must be called straight from a click, or the browser blocks the window. */
export async function signInWindow(config: OAuthConfig): Promise<{ code: string; verifier: string }> {
  const popup = window.open("", "_blank", "popup,width=600,height=800");
  if (!popup) throw w("error.popupBlocked");
  cancelSignIn();
  // The answering page has no address of ours to read the language from.
  const state = `${randomToken()}.${getLocale()}`;
  const verifier = randomToken();
  const channel = new BroadcastChannel(CALLBACK_CHANNEL);
  let timer: number | undefined;
  try {
    const answer = new Promise<string>((resolve, reject) => {
      channel.onmessage = (event: MessageEvent<CallbackMessage>) => {
        try {
          const code = codeFrom(event.data, state);
          if (code) resolve(code);
        } catch (error) {
          reject(error);
        }
      };
      abandon = () => reject(w("error.denied"));
      timer = window.setTimeout(abandon, TIMEOUT_MS);
    });
    // Handled here too, so a cancel before the await below is not "unhandled".
    answer.catch(() => undefined);
    const address = authorizeUrl(config, state, await challengeFor(verifier));
    popup.opener = null;
    popup.location.replace(address);
    return { code: await answer, verifier };
  } finally {
    window.clearTimeout(timer);
    channel.close();
    abandon = undefined;
    popup.close();
  }
}
