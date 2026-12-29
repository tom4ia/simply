/** The parts of the Cloudflare sign-in that need no window: PKCE, the address, the answer. */
export const AUTHORIZE_URL = "https://dash.cloudflare.com/oauth2/auth";
export const CALLBACK_CHANNEL = "mempal-cloudflare-sign-in";

const base64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

export const randomToken = () => base64url(crypto.getRandomValues(new Uint8Array(32)));

export async function challengeFor(verifier: string): Promise<string> {
  return base64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
}

export interface OAuthConfig {
  clientId: string;
  scopes: string;
  redirectUri: string;
}

export function authorizeUrl(config: OAuthConfig, state: string, challenge: string): string {
  const url = new URL(AUTHORIZE_URL);
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    scope: config.scopes,
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
  }).toString();
  return url.toString();
}

export interface CallbackMessage {
  state: string | null;
  code: string | null;
  error: string | null;
}

export function readCallback(search: string): CallbackMessage {
  const query = new URLSearchParams(search);
  return { state: query.get("state"), code: query.get("code"), error: query.get("error") };
}

export const DENIED = "Cloudflare sign-in was not completed. Nothing was changed. Try again.";

/** The code, or null for an answer to some other sign-in. Throws when this one was refused. */
export function codeFrom(message: CallbackMessage, state: string): string | null {
  if (!state || message.state !== state) return null;
  if (message.error || !message.code) throw DENIED;
  return message.code;
}
