# Contributing

Participation in this project is covered by the [Code of Conduct](CODE_OF_CONDUCT.md).

## Setup

Pull request CI installs Node.js 22 and runs `npm ci --legacy-peer-deps` from the repository root. Use the same install locally:

```bash
npm ci --legacy-peer-deps
```

`npm run dev` starts the Worker locally. `npm run dev:local` runs the Worker and dashboard offline, with no Cloudflare account; see [Local UX QA harness](#local-ux-qa-harness).

Vectorize and Workers AI have no local version. To use the real ones while D1 and KV stay local, copy `wrangler.jsonc` to `wrangler.mine.jsonc` (git ignores it), add `"remote": true` to the `vectorize` and `ai` bindings, put `AUTH_TOKEN` in `.dev.vars`, and run:

```bash
npx wrangler dev -c wrangler.mine.jsonc --port 8788 --persist-to ~/.mempal-local
```

`GET /health` with your token reports `vectorize.ok: true` when the remote bindings are in use. Captures write vectors to whichever index the config names, so use a throwaway index. While a `wrangler.<env>.jsonc` file exists, `npm run deploy` refuses to run; `scripts/predeploy-guard.mjs` explains why.

The desktop app lives in [`installer/`](installer/). Its own [README](installer/README.md) lists the Rust toolchain and the `npm install --legacy-peer-deps` plus `installer/` install it uses. CI installs that package with `npm ci` from `installer/`.

## Tests and typecheck

```bash
npm test
npm run typecheck
```

`npm test` runs `vitest run`. The golden-set eval replays are not part of that command. Run `npm run test:eval:full` before merging a ranking change. CI does not run that job on pull requests; it runs only when someone starts the workflow by hand.

Every pull request also runs:

- `npm run check:scope -- --inventory`
- `npm run test:coverage`
- CPU-budget tests without coverage: `npx vitest run test/unit/quarantine-cold-cpu.test.ts test/unit/quarantine-score.test.ts test/unit/versions-chain.test.ts`
- `npx wrangler deploy --dry-run`
- the Worker smoke check, `npm run smoke`: builds the deploy bundle, runs it in workerd with a fresh local D1 and KV (Workers AI and Vectorize are stand-ins), and checks the MCP tools, the OAuth sign-in, the REST endpoints and every cron. No Cloudflare account is involved. On a pull request CI also runs it on the base branch and compares the answers; when the pull request changes no Worker code (`src/`, `db/`, `public/`, `wrangler.jsonc`), a changed answer fails the job, because it can only have come from a dependency change.
- from `installer/`: `npm ci` and `npm run bundle-worker`
- on macOS and Windows: `npx tsc --noEmit` in `installer/`, then `cargo test --manifest-path installer/src-tauri/Cargo.toml`

## What a useful change looks like

- One focused change. The pull request says what changed and which of the commands above you ran.
- `npm test` and `npm run typecheck` pass.
- A ranking change includes a local `npm run test:eval:full` run.
- A desktop change is checked with the installer bundle, `tsc`, and `cargo test` steps above.
- The diff does not include tokens, credentials, or private memory contents.

Report a vulnerability through [SECURITY.md](SECURITY.md). Do not open a public issue for it.

## Local UX QA harness

Runs the real Worker and dashboard offline, for a UI change or a full walkthrough of the app, with no Cloudflare account of any kind, ever. `wrangler dev` cannot do this on its own: a real Workers AI binding needs a Cloudflare login even in local dev. This harness never asks for one.

```bash
npm run dev:local                 # boots the Worker + dashboard at http://localhost:8788
npm run ux:seed -- solo           # seeds a 3.7.0-shaped brain and boots the real 4.0 upgrade against it
npm run ux:seed -- team           # the same, plus a teammate, for the shared-history rows
UX_BRAIN=3.7-solo npm run dev:local   # run against a seeded brain instead of an empty one
npm run ux:shot -- --name=home --caption="Dashboard home"   # one screenshot, on demand (see below)
npm run ux:walkthroughs           # the scripted dashboard journeys (map section 6.2), with screenshots
npm run ux:chat                   # scripted MCP calls per AI_Instructions file (map section 6.4)
```

What it uses instead of a Cloudflare account: real local D1 and KV (via wrangler's `getPlatformProxy`), real deterministic local embeddings (the same BGE weights Workers AI serves, run in-process through `@huggingface/transformers`, the eval harness's own local-model runtime), a real cosine-similarity Vectorize double, and fixed canned replies for the handful of LLM-style calls (classify, merge decisions, digest synthesis) a real local model cannot practically stand in for. Everything else, the dashboard, the REST routes, the MCP tools, is the genuine Worker code.

`npm run ux:shot` takes one screenshot of a named screen or state on demand (any lane can use it for a before/after pair), for example:

```bash
npm run ux:shot -- --name=trash-view --caption="New Trash view" --path=/#trash --viewport=mobile --locale=it
```

Screenshots never land in this repository: they are written to `docs/superpowers/screenshots/v4/harness/<run-id>/` outside `public/`, which the project's `docs/*` gitignore rule already excludes, alongside an `index.md` captioning each one.

A journey in `npm run ux:walkthroughs` that reaches a feature not yet built on the current branch (the dashboard timeline, trash view, or settings panel, for example) reports PENDING with the exact missing UX item, not a failure; the same script turns green the moment that feature ships. None of this runs as part of `npm test` or CI's default job: it needs a local Chrome or Chromium (already present on GitHub's `ubuntu-latest` runners and most Linux desktops) and takes real wall-clock time to boot a browser and a local D1, so it stays behind its own npm scripts.
