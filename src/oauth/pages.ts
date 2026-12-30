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

export function oauthPageHtml(title: string, body: string): string {
  return `<!doctype html>
<html lang="en">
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
export function loginHtml(error?: string): string {
  return oauthPageHtml("simply", `
    <h1 class="visually-hidden">simply</h1>
    <p>Enter your Bearer token to connect to your personal memory layer. This is the password you chose when you set up simply.</p>
    <form method="POST">
      <input type="password" name="password" placeholder="Bearer token (your setup password)" autofocus autocomplete="current-password" />
      <button type="submit">Connect</button>
    </form>
    <div class="auth-error">${error ? escapeHtml(error) : ""}</div>
  `);
}

export function authorizeErrorHtml(hint: string, detail?: string): string {
  const detailBlock = detail
    ? `<p class="auth-detail">${escapeHtml(detail)}</p>`
    : "";
  return oauthPageHtml("simply: sign-in error", `
    <h1>Could not start sign-in</h1>
    <p class="auth-hint">${escapeHtml(hint)}</p>
    ${detailBlock}
  `);
}

export function authorizeErrorHint(message: string): string {
  if (message.includes("Invalid client") || message.includes("clientId")) {
    return "Your MCP client has a stale OAuth registration. In Cursor: Settings → MCP → remove mempal, add it again, then click Connect.";
  }
  if (message.includes("redirect URI")) {
    return "The redirect URI from your MCP client does not match its registration. Remove and re-add the MCP server in Cursor, then authenticate again.";
  }
  return "Open this page from your MCP client (Cursor, Claude, ChatGPT), not by typing the URL manually.";
}
