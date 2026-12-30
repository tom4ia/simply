<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand-lockup-reverse.svg">
    <img src="public/brand-lockup.svg" alt="simply" width="260">
  </picture>
</p>

<h3 align="center">One shared memory for all your AI agents, in your own Cloudflare account.</h3>

<p align="center">Tell ChatGPT once. Claude, Cursor and Codex can recall it too.</p>

<p align="center">
  <a href="https://app.heysimply.ai"><b>Try free</b></a> ·
  <a href="https://heysimply.ai">Website</a> ·
  <a href="#connect-your-agents">Agents</a> ·
  <a href="#your-data">Your data</a> ·
  <a href="#install">Install</a> ·
  <a href="README.es.md">Español</a>
</p>

<p align="center">
  <a href="https://cdn.jsdelivr.net/gh/tom4ia/simply@3e2e2e250f1aa384c7b2662af70c276bd6626c3b/assets/readme/simply-demo-en.mp4"><img src="assets/readme/demo-poster-en.png" alt="Watch the simply demo video (36 seconds, with sound)" width="900"></a>
</p>

<p align="center">
  <img src="assets/readme/home-light.png" alt="The simply dashboard home screen, with example data" width="900">
</p>

## Why

Each AI app keeps its own memory, or none. Switch from one to another and you explain your project again.

simply is a small server that holds that context in one place. Your agents save to it and search it over [MCP](https://modelcontextprotocol.io), the open protocol for connecting tools to AI apps. A decision you make in ChatGPT is there when you open Claude.

The server, the database and the search index run in a Cloudflare account that belongs to you. A free account is enough to start.

## What it does

### Finds things by meaning

Ask in your own words. simply combines meaning with keyword search, so an agent can find "ship the landing page first" when you ask about the launch plan. You can ask from the dashboard too.

### Keeps every project apart

File memories under a project, and an agent can search only that one. Decisions, preferences, tasks and notes all live in the same place, each with the app that saved it.

<img src="assets/readme/memories-light.png" alt="The list of memories in the dashboard, with example data" width="900">

### Shows your tasks as a board

Memories tagged as tasks appear on a board, so what you told one agent to follow up on doesn't stay buried in a chat.

<img src="assets/readme/kanban-light.png" alt="The task board in the dashboard, with example data" width="900">

### Links related memories

Browse how memories connect in a graph, or ask an agent for the connections of one of them.

<img src="assets/readme/graph-light.png" alt="The memory graph in the dashboard, with example data" width="900">

### And also

- **History and undo.** See what changed in a memory and reverse the last change. Forgotten memories stay in the trash for 14 days by default.
- **A brief at the start of a session.** What is due, what is still open and what changed.
- **Team mode.** Each person has a private space and chooses what to share with the team. Private memories are hidden from other members and admins in the app. Whoever owns the Cloudflare account can still open the database itself.
- **Other sources.** Bring in Notion pages, email and calendars, or save from a browser bookmarklet and iPhone Shortcuts.
- **Backup.** Export your memories, their connections and your projects to a file and import it again. Trash, edit history and settings are not included.
- **Dashboard in English, Spanish and Italian.** The web installer sets up a multilingual search model, so recall works in Spanish too. Installs made with the Deploy button, by hand or before that model was added use an English one, and recall in other languages is noticeably weaker there.

## Connect your agents

Every agent uses the same address, `https://YOUR-WORKER-URL/mcp`, and signs in with your simply password. The web installer shows the steps for each app.

| Agent | Saves and recalls over MCP | Automatic hooks (optional) |
| --- | :---: | --- |
| ChatGPT | Yes | |
| Claude | Yes | |
| Claude Code | Yes | [Recall at start, save at end](integrations/claude-code-hooks/README.md) |
| Codex CLI | Yes | [Recall at start, save at end](integrations/codex-cli-hooks/README.md) |
| Cursor | Yes | [Recall at start, save at end](integrations/cursor-hooks/README.md) |
| Devin CLI and Desktop | Yes | [Recall at start, save at end](integrations/devin-hooks/README.md) |
| OpenCode | Yes | [Recall at start, save when idle or done](integrations/opencode-plugin/README.md) |
| Gemini CLI | Yes | [Recall at start](integrations/gemini-cli-hooks/README.md) |
| VS Code Copilot (local) | Yes | [Recall at start](integrations/vscode-copilot-hooks/README.md) |
| Pana, Manus, Grok Bot | Yes | |
| Any other MCP client | Yes | |

Some apps only allow custom connections on certain plans or in their desktop version. Clients without OAuth can send an `Authorization: Bearer <token>` header. Scripts can use the same server over plain HTTP.

If a connection fails, see [Connection troubleshooting](docs/troubleshooting.md).

To make an agent use its memory without being asked, paste the text for your app from [AI_Instructions](AI_Instructions) into its custom instructions.

## How it works

```mermaid
flowchart LR
  A[ChatGPT] <--> W
  B[Claude] <--> W
  C[Cursor, Codex and others] <--> W
  subgraph CF[Your Cloudflare account]
    W[simply Worker<br/>MCP, REST and dashboard]
    W <--> D[(D1<br/>your memories)]
    W <--> V[(Vectorize<br/>search index)]
    W <--> AI[Workers AI<br/>search and summaries]
  end
```

1. An agent calls `remember`. The Worker saves the text in D1 and its search vector in Vectorize.
2. Another agent calls `recall`. simply looks for matches by meaning and by keyword, and returns the best ones with their source and date.
3. A nightly job links related memories, writes summaries and flags notes that may be out of date.

Agents get [tools](docs/memory-tools.md) to save, search, edit, link, share and undo. The code is organized as described in [src/ARCHITECTURE.md](src/ARCHITECTURE.md).

## Your data

- **It is stored in your account.** Memories live in your own D1 database and Vectorize index. We run no server that holds them.
- **AI runs in your account too.** Embeddings and summaries use Cloudflare Workers AI.
- **Your agents see what they recall.** When ChatGPT or Claude searches your memory, the results go to that app and its own privacy terms apply.
- **The web installer uses a relay.** Browsers can't call the Cloudflare API directly, so during setup or a password reset a small [bridge](bridge/README.md) passes those calls along. Your temporary Cloudflare access and the new password go through it. It stores and logs nothing, and never handles your memories. The Deploy button and the command line don't use it.
- **The dashboard makes a few outside requests.** It loads its icons from a public CDN and checks GitHub for new versions.
- **You can leave.** Export your memories, delete any of them, or remove everything from your Cloudflare account.

On Cloudflare's free plan, going past the daily database or AI limits gives you errors until they reset at midnight UTC, not a bill. On a paid Workers plan, Cloudflare bills your account for the extra usage.

## Install

### In your browser

Open **[app.heysimply.ai](https://app.heysimply.ai)**, sign in with Cloudflare, choose a password and connect your first agent. There is nothing to download, and it works from a phone.

### With the Deploy button

<a href="https://deploy.workers.cloudflare.com/?url=https://github.com/tom4ia/simply"><img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare"></a>

1. Click the button and sign in with Cloudflare.
2. Cloudflare creates a Worker, a D1 database, a KV namespace and a Vectorize index.
3. Set **AUTH_TOKEN** to the password you want, for example the output of `openssl rand -base64 32`. If asked for Vectorize settings, use **DIMENSION** `384` and **METRIC** `cosine`.
4. Open your new Worker URL, sign in with that password and follow the guide to connect your agents.

### From the command line

You need Node.js 22 or later and a Cloudflare account.

```bash
git clone https://github.com/tom4ia/simply.git
cd simply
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

The browser installer names your Worker `simply`, so its address is `simply.<your-subdomain>.workers.dev`. The Deploy button and the command line use the project's earlier name, `mempal`, so updating an existing install never creates a second one. The database and the search index are called `mempal-db` and `mempal-vectors` in every install.

## Contributing

Bug reports, ideas and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md), or run the whole app offline, with no Cloudflare account:

```bash
npm ci
npm run dev:local
```

Found a security problem? Report it privately, as [SECURITY.md](SECURITY.md) explains.

## License

MIT licensed, see [LICENSE](LICENSE). Not affiliated with Cloudflare.
