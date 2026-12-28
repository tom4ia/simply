<p align="center"><img src="public/brand-lockup-reverse.svg" alt="Mempal" width="260"></p>

# Mempal

**One memory for every AI you use.** Mempal is a personal memory layer that ChatGPT, Claude, Cursor and any MCP client can read and write. It runs entirely in *your own* Cloudflare account, on the free plan. We host nothing.

<p align="center"><a href="https://deploy.workers.cloudflare.com/?url=https://github.com/tomascnavas/mempal"><img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare"></a></p>

## Install in two minutes

1. Click **Deploy to Cloudflare** above and sign in with Cloudflare (a free account is fine).
2. Cloudflare provisions everything Mempal needs: a Worker, a D1 database, a KV namespace and a Vectorize index.
3. In the configuration form, set **AUTH_TOKEN** to the password you want for your Mempal (a phrase like `coffee-lover-2026`, or `openssl rand -base64 32`). If asked for Vectorize settings, use **DIMENSION** `384` and **METRIC** `cosine`.
4. Open your new Worker URL, sign in with that password, and follow the on-screen guide to connect ChatGPT, Claude and the rest.

Your MCP endpoint is `https://YOUR-WORKER-URL/mcp`. Use OAuth where the client supports it, or an `Authorization: Bearer <token>` header.

## Deploy from the command line

```bash
npm install
npx wrangler d1 create mempal-db
npx wrangler vectorize create mempal-vectors --dimensions=384 --metric=cosine
npx wrangler kv namespace create OAUTH_KV
npx wrangler deploy
npx wrangler secret put AUTH_TOKEN
```

## Credits and license

Mempal is a rebranded distribution of [second-brain-cloudflare](https://github.com/rahilp/second-brain-cloudflare) by Rahil Pirani and contributors, used under its license (see [LICENSE](LICENSE)). The original documentation is kept in [docs/UPSTREAM_README.md](docs/UPSTREAM_README.md).
