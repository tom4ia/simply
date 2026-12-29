// The pieces of the shared screens that only the web target draws. English
// only, like the rest of that target.
import { invoke } from "../platform";
import { t } from "../i18n";
import { badge, copyText, h, type ConnectionDetails } from "../shared";
import { PERSONAL_AGENTS, STATUS_LABEL, type AgentApp } from "./apps";

export const PREVIEW_DETAILS_NOTICE =
  "These are sample links. Nothing was installed, so they do not open or connect to anything.";

/** Under "Forgot your password?": a team member has no password here to reset. */
export const WEB_RESET_MEMBER_NOTE =
  "Joined someone else's team? You can't reset it here. Ask the person who invited you for a new sign-in token.";

/** The name the server gets inside each app's own list. */
const SERVER_NAME = "mempal";

/**
 * The Tools step without one-click setup: a browser cannot see or change the
 * apps on this computer. Personal agents come from `apps.ts`. The commands are
 * the ones `scripts/connect-ai-clients.sh` runs, and the settings snippets are
 * the entries the desktop app writes (`mcp_config.rs`).
 */
export function webToolRows(details: ConnectionDetails): HTMLElement {
  const url = details.mcpUrl;
  const json = (value: unknown) => JSON.stringify(value, null, 2);

  const row = (title: string, sub: string, actions: HTMLElement[], status?: string) =>
    h("div", { class: "row" }, [
      h("div", {}, [
        h("div", { class: "row-title" }, status ? [title, badge(status)] : [title]),
        h("div", { class: "row-sub" }, [sub]),
      ]),
      ...(actions.length ? [h("div", { class: "row-actions" }, actions)] : []),
    ]);

  const copyButton = (title: string, label: string, text: string) => {
    const copy = h("button", { class: "btn-secondary", "aria-label": `${label} ${title}` }, [label]);
    copy.addEventListener("click", () => void copyText(text, copy));
    return copy;
  };

  const agent = (app: AgentApp) => {
    // No buttons: nothing here is known to work.
    if (app.status !== "ready") return row(app.name, app.sub, [], STATUS_LABEL[app.status]);
    const { label, url: target } = app.open;
    const text = label === "guide" ? "Open guide" : t("common.openSettings");
    const open = h("button", { class: "btn-ghost", "aria-label": `${text} ${app.name}` }, [text]);
    open.addEventListener("click", () => void invoke("open_external", { url: target }));
    return row(app.name, app.sub, [copyButton(app.name, t("common.copyLink"), url), open]);
  };

  const tool = (title: string, sub: string, label: string, text: string) =>
    row(title, sub, [copyButton(title, label, text)]);

  const inTerminal = "Copy the command, then run it in a terminal.";
  return h("div", { class: "card" }, [
    h("h2", { class: "group-head" }, ["Personal agents"]),
    ...PERSONAL_AGENTS.map(agent),
    h("h2", { class: "group-head" }, ["Coding tools"]),
    tool(t("tools.claudeCode"), inTerminal, "Copy command",
      `claude mcp add --transport http ${SERVER_NAME} "${url}"`),
    tool(t("tools.codex"), inTerminal, "Copy command",
      `codex mcp add ${SERVER_NAME} --url "${url}"`),
    tool(t("tools.cursor"), "Copy the settings, then add them to ~/.cursor/mcp.json.", "Copy settings",
      json({ mcpServers: { [SERVER_NAME]: { url } } })),
    tool(t("tools.devin"), "Copy the settings, then add them to Devin's mcp_config.json.", "Copy settings",
      json({ mcpServers: { [SERVER_NAME]: { url } } })),
    tool(t("tools.opencode"), "Copy the settings, then add them to opencode.json.", "Copy settings",
      json({ mcp: { [SERVER_NAME]: { type: "remote", url } } })),
  ]);
}

/** The MIT credit, in the landing page's words. */
export function attribution(): HTMLElement {
  const external = { target: "_blank", rel: "noopener noreferrer" };
  return h("p", { class: "footnote attribution" }, [
    "Built on ",
    h("a", { href: "https://github.com/rahilp/second-brain-cloudflare", ...external }, ["Second Brain"]),
    " by Rahil P, ",
    h("a", { href: "/LICENSE.txt", ...external }, ["MIT licensed"]),
    ". Not affiliated with Cloudflare.",
  ]);
}
