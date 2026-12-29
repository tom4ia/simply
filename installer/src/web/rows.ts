// The pieces of the shared screens that only the web target draws. English
// only, like the rest of that target.
import { invoke } from "../platform";
import { t } from "../i18n";
import { copyText, h, type ConnectionDetails } from "../shared";

export const PREVIEW_DETAILS_NOTICE =
  "These are sample links. Nothing was installed, so they do not open or connect to anything.";

/** The name the server gets inside each app's own list. */
const SERVER_NAME = "mempal";

/**
 * The Tools step without one-click setup: a browser cannot see or change the
 * apps on this computer. The commands are the ones
 * `scripts/connect-ai-clients.sh` runs, and the settings snippets are the
 * entries the desktop app writes (`mcp_config.rs`).
 */
export function webToolRows(details: ConnectionDetails): HTMLElement {
  const url = details.mcpUrl;
  const json = (value: unknown) => JSON.stringify(value, null, 2);

  const row = (title: string, sub: string, copyLabel: string, text: string, settingsUrl?: string) => {
    const copy = h("button", { class: "btn-secondary", "aria-label": `${copyLabel} ${title}` }, [
      copyLabel,
    ]);
    copy.addEventListener("click", () => void copyText(text, copy));
    const actions = h("div", { class: "row-actions" }, [copy]);
    if (settingsUrl) {
      const open = h(
        "button",
        { class: "btn-ghost", "aria-label": `${t("common.openSettings")} ${title}` },
        [t("common.openSettings")],
      );
      open.addEventListener("click", () => void invoke("open_external", { url: settingsUrl }));
      actions.append(open);
    }
    return h("div", { class: "row" }, [
      h("div", {}, [
        h("div", { class: "row-title" }, [title]),
        h("div", { class: "row-sub" }, [sub]),
      ]),
      actions,
    ]);
  };

  const inTerminal = "Copy the command, then run it in a terminal.";
  return h("div", { class: "card" }, [
    row(t("tools.chatgpt"), t("tools.pasteInSettings"), t("common.copyLink"), url,
      "https://chatgpt.com/#settings/Connectors"),
    row(t("tools.claudeWeb"), t("tools.pasteInSettings"), t("common.copyLink"), url,
      "https://claude.ai/settings/connectors"),
    row(t("tools.claudeCode"), inTerminal, "Copy command",
      `claude mcp add --transport http ${SERVER_NAME} "${url}"`),
    row(t("tools.codex"), inTerminal, "Copy command",
      `codex mcp add ${SERVER_NAME} --url "${url}"`),
    row(t("tools.cursor"), "Copy the settings, then add them to ~/.cursor/mcp.json.", "Copy settings",
      json({ mcpServers: { [SERVER_NAME]: { url } } })),
    row(t("tools.devin"), "Copy the settings, then add them to Devin's mcp_config.json.", "Copy settings",
      json({ mcpServers: { [SERVER_NAME]: { url } } })),
    row(t("tools.opencode"), "Copy the settings, then add them to opencode.json.", "Copy settings",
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
