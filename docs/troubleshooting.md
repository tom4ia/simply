# Connection troubleshooting

## Opera warnings when you sign in

Opera can show "Did you mean gmail.com?" and block the sign-in page. It happens when your `workers.dev` subdomain contains `gmail-com`, which Cloudflare generates for accounts created with a Gmail address.

- Click **Ignore** on the warning, or open the sign-in link in another browser.
- To fix it for good, change the subdomain in [Workers subdomain settings](https://dash.cloudflare.com/?to=/:account/workers/subdomain) to a name without `gmail`, or attach your own domain under **Worker → Settings → Domains & Routes**. Then update the address in every connected app and sign in again.

## Cursor OAuth shows an error instead of the sign-in form

Cursor may be using an old registration. Remove the MCP server from Cursor, add it again with your Worker's `/mcp` address, and sign in once more.

## Claude Code tool visibility

Claude Code and Cursor can load tools late, so a connected server may not list `remember` or `recall` at first. Ask the agent to run `recall` with a plain question. If it returns results, or says no memories were found, the connection works.

Treat it as down only when a tool call returns an error, such as a failed sign-in, a network error or a 5xx. If the agent reports it unavailable without trying a tool, run `scripts/connect-ai-clients.sh` (or `.ps1`) again to refresh its instructions.
