<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand-lockup-reverse.svg">
    <img src="public/brand-lockup.svg" alt="simply" width="260">
  </picture>
</p>

# simply

**One memory for every AI you use.** simply is a personal memory layer that ChatGPT, Claude, Cursor and any MCP client can read and write. It runs entirely in *your own* Cloudflare account, on the free plan. We host nothing.

<p align="center"><a href="https://deploy.workers.cloudflare.com/?url=https://github.com/tomascnavas/mempal"><img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare"></a></p>

## Install in two minutes

1. Click **Deploy to Cloudflare** above and sign in with Cloudflare (a free account is fine).
2. Cloudflare provisions everything simply needs: a Worker, a D1 database, a KV namespace and a Vectorize index.
3. In the configuration form, set **AUTH_TOKEN** to the password you want for your simply memory (a phrase like `coffee-lover-2026`, or `openssl rand -base64 32`). If asked for Vectorize settings, use **DIMENSION** `384` and **METRIC** `cosine`.
4. Open your new Worker URL, sign in with that password, and follow the on-screen guide to connect ChatGPT, Claude and the rest.

Your MCP endpoint is `https://YOUR-WORKER-URL/mcp`. Use OAuth where the client supports it, or an `Authorization: Bearer <token>` header.

## Deploy from the command line

You need Node.js 22 or later and a Cloudflare account.

```bash
git clone https://github.com/tomascnavas/mempal.git
cd mempal
npm ci
npx wrangler login
npm run vectors:create
cp .dev.vars.example .dev.vars
```

Open `.dev.vars` and set `AUTH_TOKEN` to the password you want. Git ignores this file. Then deploy:

```bash
npx wrangler deploy --secrets-file .dev.vars
```

- `vectors:create` makes the `mempal-vectors` index and the `workspace_id` metadata index that search filters on.
- The deploy creates the `mempal-db` database and the KV namespace, so you don't create them yourself. If it asks about the KV namespace, choose **Create new**.
- The first deploy needs `--secrets-file` because `AUTH_TOKEN` is required and can't be set before the Worker exists. Later deploys only need `npx wrangler deploy`.

## Credits and license

simply is a rebranded distribution of [second-brain-cloudflare](https://github.com/rahilp/second-brain-cloudflare) by Rahil Pirani and contributors, used under its license (see [LICENSE](LICENSE)). The original documentation is kept in [docs/UPSTREAM_README.md](docs/UPSTREAM_README.md).
