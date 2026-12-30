import { PASSWORD_NOT_SET_MESSAGE } from "../lib/owner-password";

const OAUTH_PAGE_STYLES = `
    @font-face { font-family: 'Geist'; src: url(/fonts/geist-latin-wght-normal.woff2) format('woff2'); font-weight: 100 900; font-display: swap; }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --bg: #f8f8f6; --card: #fdfdfc;
      --ink: #0a0a0a; --muted: #55585c; --line: #e6e6e3;
      --action: #0a0a0a; --action-hover: #2b2b2a; --on-action: #ffffff;
      --focus: #0a0a0a; --danger: #b42318;
      --font-display: 'Geist', system-ui, sans-serif;
      --font-sans: 'Geist', system-ui, sans-serif;
      --ease: cubic-bezier(0.16, 1, 0.3, 1);
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #0f0f0e; --card: #181817;
        --ink: #f8f8f6; --muted: #c2c4c5; --line: #2a2a28;
        --action: #f8f8f6; --action-hover: #dcdcd8; --on-action: #0a0a0a;
        --focus: #f8f8f6; --danger: #ff8a7a;
      }
    }
    body { background: var(--bg); font-family: var(--font-sans); color: var(--ink); min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 0 18px; }
    .auth-card { width: 100%; max-width: 400px; padding: 40px 32px; background: var(--card); box-shadow: inset 0 0 0 1px var(--line); border-radius: 28px; display: flex; flex-direction: column; align-items: center; animation: fade-in 0.5s var(--ease); }
    @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
    .brand-lockup { display: block; width: 131px; height: 33px; margin-bottom: 28px; }
    h1 { font-family: var(--font-display); font-size: 24px; font-weight: 525; letter-spacing: -0.02em; margin-bottom: 9px; text-align: center; }
    .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    p { font-size: 14px; color: var(--muted); margin-bottom: 34px; text-align: center; line-height: 1.6; max-width: 300px; }
    form { width: 100%; display: flex; flex-direction: column; gap: 11px; margin-bottom: 14px; }
    input { width: 100%; padding: 14px 16px; background: var(--bg); border: 1px solid var(--line); border-radius: 14px; font-family: var(--font-sans); font-size: 15px; color: var(--ink); outline: none; transition: border-color 0.18s, box-shadow 0.18s; }
    input::placeholder { color: var(--muted); }
    button { width: 100%; height: 44px; display: flex; align-items: center; justify-content: center; background: var(--action); color: var(--on-action); border: none; border-radius: 999px; font-family: var(--font-sans); font-size: 15px; font-weight: 550; cursor: pointer; transition: background-color 0.15s var(--ease); }
    button:hover { background: var(--action-hover); }
    :is(input, button):focus-visible { outline: 3px solid var(--focus); outline-offset: 4px; }
    .auth-error { font-size: 13px; color: var(--danger); text-align: center; margin-top: 10px; min-height: 18px; }
    .auth-hint { font-size: 13px; color: var(--muted); text-align: center; line-height: 1.55; max-width: 340px; }
    .auth-asking { margin-bottom: 20px; overflow-wrap: anywhere; }
    .auth-asking b { color: var(--ink); font-weight: 550; }
    .auth-detail { font-size: 12px; color: var(--muted); text-align: center; margin-top: 14px; line-height: 1.45; max-width: 340px; }
`;

export const OAUTH_BRAND_LOCKUP = `<picture>
      <source srcset="/brand-lockup-reverse.svg" media="(prefers-color-scheme: dark)" />
      <img class="brand-lockup" src="/brand-lockup.svg" alt="simply" width="131" height="33" />
    </picture>`;

// Ampersand first so the entities introduced below survive later passes.
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** This page is built on the server, so its language is the browser's own: Spanish or English. */
export type PageLocale = "en" | "es";

export function pageLocale(request: Request): PageLocale {
  const first = request.headers.get("Accept-Language")?.split(",")[0].trim().toLowerCase() ?? "";
  return /^es(-|;|$)/.test(first) ? "es" : "en";
}

const TEXT = {
  en: {
    lede: "Enter your Bearer token to connect to your personal memory layer. This is the password you chose when you set up simply.",
    placeholder: "Bearer token (your setup password)",
    connect: "Connect",
    asking: "{app} is asking for access to your memories. After you sign in you go to {place}. Continue only if you started this.",
    unnamedApp: "An app",
    invalid: "Invalid token",
    passwordNotSet: PASSWORD_NOT_SET_MESSAGE,
    tooMany: "Too many failed sign-ins. Wait a minute and try again.",
    errorPage: "simply: sign-in error",
    errorTitle: "Could not start sign-in",
    staleClient: "Your MCP client has a stale OAuth registration. In Cursor: Settings → MCP → remove simply (mempal in older setups), add it again, then click Connect.",
    redirect: "The redirect URI from your MCP client does not match its registration. Remove and re-add the MCP server in Cursor, then authenticate again.",
    openFromClient: "Open this page from your MCP client (Cursor, Claude, ChatGPT), not by typing the URL manually.",
  },
  es: {
    lede: "Escribe tu token de acceso para conectarte a tu memoria personal. Es la contraseña que elegiste al configurar simply.",
    placeholder: "Token de acceso (tu contraseña)",
    connect: "Conectar",
    asking: "{app} pide acceso a tus recuerdos. Al iniciar sesión irás a {place}. Continúa solo si tú empezaste esto.",
    unnamedApp: "Una aplicación",
    invalid: "El token no es válido",
    passwordNotSet:
      "Esta memoria de simply todavía no tiene una contraseña propia, así que no se puede abrir. En el panel de Cloudflare, " +
      "abre la configuración (Settings) de este Worker, entra en Variables and Secrets, define AUTH_TOKEN con una contraseña que elijas y publica el cambio (Deploy).",
    tooMany: "Demasiados intentos fallidos. Espera un minuto e inténtalo de nuevo.",
    errorPage: "simply: error al iniciar sesión",
    errorTitle: "No se pudo iniciar sesión",
    staleClient: "El registro OAuth de tu cliente MCP ya no es válido. En Cursor: Settings → MCP → quita simply (mempal si lo configuraste antes), agrégalo de nuevo y haz clic en Connect.",
    redirect: "La dirección de retorno de tu cliente MCP no coincide con su registro. Quita el servidor MCP en Cursor, agrégalo de nuevo y vuelve a iniciar sesión.",
    openFromClient: "Abre esta página desde tu cliente MCP (Cursor, Claude, ChatGPT), no escribiendo la dirección a mano.",
  },
} satisfies Record<PageLocale, Record<string, string>>;

export const pageText = (locale: PageLocale) => TEXT[locale];

/** Who is asking, and where the sign-in goes back to. Anyone can register a client under any name. */
export interface AskingClient {
  name?: string;
  redirectUri: string;
}

function askingHtml({ name, redirectUri }: AskingClient, locale: PageLocale): string {
  let place = redirectUri;
  try {
    const url = new URL(redirectUri);
    place = /^https?:$/.test(url.protocol) ? url.host : `${url.protocol}//${url.host}`;
  } catch {
    // Shown as it came.
  }
  const text = TEXT[locale];
  const parts: Record<string, string> = { app: name?.trim().slice(0, 60) || text.unnamedApp, place: place.slice(0, 120) };
  return `<p class="auth-hint auth-asking">${text.asking.replace(/\{(\w+)\}/g, (_, key) => `<b>${escapeHtml(parts[key])}</b>`)}</p>`;
}

export function oauthPageHtml(title: string, body: string, locale: PageLocale = "en"): string {
  return `<!doctype html>
<html lang="${locale}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="theme-color" content="#f8f8f6" />
  <meta name="theme-color" content="#0f0f0e" media="(prefers-color-scheme: dark)" />
  <title>${escapeHtml(title)}</title>
  <style>${OAUTH_PAGE_STYLES}</style>
</head>
<body>
  <div class="auth-card">
    ${OAUTH_BRAND_LOCKUP}
    ${body}
  </div>
</body>
</html>`;
}

// Hosted OAuth login page. Self-contained (no CDN) so auth works in any browser session.
export function loginHtml(error?: string, locale: PageLocale = "en", client?: AskingClient): string {
  const text = TEXT[locale];
  return oauthPageHtml("simply", `
    <h1 class="visually-hidden">simply</h1>
    <p>${text.lede}</p>
    ${client ? askingHtml(client, locale) : ""}
    <form method="POST">
      <input type="password" name="password" placeholder="${text.placeholder}" aria-label="${text.placeholder}" autofocus autocomplete="current-password" />
      <button type="submit">${text.connect}</button>
    </form>
    <div class="auth-error" role="alert">${error ? escapeHtml(error) : ""}</div>
  `, locale);
}

export function authorizeErrorHtml(hint: string, detail?: string, locale: PageLocale = "en"): string {
  const detailBlock = detail
    ? `<p class="auth-detail">${escapeHtml(detail)}</p>`
    : "";
  return oauthPageHtml(TEXT[locale].errorPage, `
    <h1>${TEXT[locale].errorTitle}</h1>
    <p class="auth-hint">${escapeHtml(hint)}</p>
    ${detailBlock}
  `, locale);
}

export function authorizeErrorHint(message: string, locale: PageLocale = "en"): string {
  if (message.includes("Invalid client") || message.includes("clientId")) {
    return TEXT[locale].staleClient;
  }
  if (message.includes("redirect URI")) {
    return TEXT[locale].redirect;
  }
  return TEXT[locale].openFromClient;
}
