# Memory tools

| Tool | What it does |
| --- | --- |
| `remember` | Store ideas, decisions, preferences, and project context; optionally when a fact became or stopped being true |
| `append` | Add a timestamped update to an existing memory |
| `update` | Replace an existing memory; optionally set when it stopped being true |
| `recall` | Find memories by meaning rather than exact wording; optionally what was true as of a past date |
| `brief` | Show due items, open commitments, stale memories, and pending insights |
| `resolve` | Settle one tracked task, date, insight, or stale fact |
| `digest` | Read the latest existing automatic summary for a project or tag |
| `history` | Read a memory's recorded changes, with the text before each one |
| `list_recent` | Browse recently saved memories |
| `explore_memory` | Open the Memory Explorer, a read-only panel to browse and search memories, in apps that support MCP Apps (Claude on the web and desktop, ChatGPT). Called only when you ask to see or browse your memories |
| `list_teams` | List shared teams you belong to (names and ids). In v3.0.0 this is one team; used by MCP clients for future multi-team support |
| `list_projects` | List projects in scope, with display names, descriptions, and memory counts |
| `get_prompt_capsule` | Read a deterministic core or project context projection for a gateway-controlled prompt prefix |
| `get` | Read one memory by ID |
| `forget` | Move a memory to the trash (undo brings it back) |
| `undo` | Reverse the most recent change to a memory, or restore one from the trash |
| `set_status` | Mark a memory `canonical`, `draft`, or `deprecated` |
| `link` | Add an explicit relationship between two memories |
| `unlink` | Remove a relationship between two memories |
| `connections` | List the memories connected to a memory |
| `share` | Move a memory between the Personal and Shared layers |

A memory keeps the dates it was true for: recall with `as_of` answers what was actually true on a past date, and a fact that a newer one replaces is kept as history instead of being marked wrong.

On a team brain, memory tools accept a `workspace` of `personal` or `company` when you want to choose a layer explicitly. `company` is the wire value for the Shared team layer. Without `workspace`, captures use the member and team defaults, while recall searches everything that person is allowed to see.

Optional `team` (workspace id) and MCP `list_teams` / `GET /team/workspaces` are wired for a future multi-team release. **In v3.0.0 you can omit them** — each brain has one shared team and the primary team is used automatically.

## Projects

Memories live on four axes: **workspace** = who can see it (personal / company / team) — tenancy, unchanged. **project** = what it's about — a named, managed container. **tags** = free-form facets, unchanged. **source** = where it came from, unchanged. Call `list_projects` to discover projects in scope and pass `project` on remember to group related memories. A memory can belong to one or more projects; use projects to organize by topic, initiative, or context rather than bare topic tags.

CLI example:

```bash
brain remember --workspace company "We ship on Thursdays"
brain recall --workspace company "when do we ship?"
brain recall --project website "what did we decide about hosting?"
```

Gateways that build a stable prompt prefix can read [Prompt Capsules](prompt-capsules.md).
