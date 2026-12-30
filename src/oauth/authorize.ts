import type { Env } from "../env";
import { resolveIdentityFromToken } from "../lib/identity";
import { ownerPassword } from "../lib/owner-password";
import { authorizeErrorHint, authorizeErrorHtml, loginHtml, pageLocale, pageText } from "./pages";

/** A page that takes a password: never framed by another site, never kept by a cache. */
const PAGE_HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  "Content-Security-Policy": "frame-ancestors 'none'",
  "X-Frame-Options": "DENY",
};

export async function handleOAuthAuthorize(request: Request, env: Env): Promise<Response> {
  const locale = pageLocale(request);
  let oauthReq: any;
  try {
    // workers-oauth-provider mis-parses POST bodies; pass a URL-only GET clone
    // so parseAuthRequest reads the query params cleanly.
    const parseReq = request.method === "POST" ? new Request(request.url, { method: "GET" }) : request;
    oauthReq = await (env as any).OAUTH_PROVIDER.parseAuthRequest(parseReq);
  } catch (e) {
    const detail = e instanceof Error ? e.message : String(e);
    console.error("OAuth authorize parse failed:", detail);
    return new Response(authorizeErrorHtml(authorizeErrorHint(detail, locale), detail, locale), {
      status: 400, headers: PAGE_HEADERS,
    });
  }
  // BE-5: the client's own registered name, read once at sign-in so every later
  // request carries it on ctx.props at no extra cost (src/mcp/client-label.ts,
  // resolveClientLabel's source 1). Absent entirely, not stored as "", when the
  // client registered without one — an empty prop and a missing prop must not
  // read the same to a caller checking `"clientName" in props`.
  const client = await (env as any).OAUTH_PROVIDER.lookupClient(oauthReq.clientId);
  const clientName = client?.clientName;
  const asking = oauthReq.redirectUri ? { name: clientName, redirectUri: oauthReq.redirectUri } : undefined;
  const page = (status: number, error?: string) =>
    new Response(loginHtml(error, locale, asking), { status, headers: PAGE_HEADERS });
  if (request.method === "POST") {
    const form = await request.formData();
    const password = String(form.get("password") ?? "").trim();
    let grantUserId = "owner";
    let propsUserId = "owner";
    if (password !== ownerPassword(env)) {
      const identity = await resolveIdentityFromToken(password, env);
      if (!identity) {
        const text = pageText(locale);
        return page(401, ownerPassword(env) === null ? text.passwordNotSet : text.invalid);
      }
      grantUserId = identity.userId;
      propsUserId = identity.userId;
    }
    const { redirectTo } = await (env as any).OAUTH_PROVIDER.completeAuthorization({
      request: oauthReq,
      userId: grantUserId,
      scope: oauthReq.scope,
      props: { userId: propsUserId, clientId: oauthReq.clientId, ...(clientName ? { clientName } : {}) },
    });
    return Response.redirect(redirectTo, 302);
  }
  return page(200);
}
