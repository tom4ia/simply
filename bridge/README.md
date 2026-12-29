# Installer bridge

Browsers cannot call the Cloudflare API, so the web installer (`../installer`, web target) sends its calls through this Worker. It is used only while someone is installing or looking up their Mempal.

What it promises, and where the code keeps it (`src/index.ts`, checked by `test/unit/installer-bridge.test.ts`):

- **Nothing is stored or logged.** It has no storage, makes no log calls, and request logging is off in `wrangler.jsonc`. Keep it off: request addresses contain account ids. The access token and the new Mempal's password pass through during an install and are not kept.
- **It is not an open proxy.** Only the calls in `ALLOWED` are relayed, for the Worker `mempal` and the index `mempal-vectors`. Nothing can be deleted, and no database or key-value content can be read.
- **One site only.** Any `Origin` other than `ALLOWED_ORIGIN` is refused. This stops other websites, not scripts, which can fake the header but would still need their own Cloudflare access.
- **No memories.** The page talks to the installed Mempal directly.
- **Access is given back.** The page revokes its token when setup ends, fails, or the page closes. No refresh token is requested, so an unrevoked token expires by itself.

## Going live

1. Create the OAuth client in Cloudflare (**Manage Account > OAuth clients**): authorization code, token authentication method `none` (PKCE), redirect URL `https://<site>/oauth/callback`.
2. Set `ALLOWED_ORIGIN` and `CF_OAUTH_CLIENT_ID` in `wrangler.jsonc`, then `npx wrangler deploy --config bridge/wrangler.jsonc`.
3. Build the site with the three settings in `installer/.env.example`. Without all three it builds the preview, which installs nothing.
