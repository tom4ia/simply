// Which apps the web Tools step lists, and what each one is told to do. Data
// only, so the tests can read it without a browser.
//
// An agent gets steps and buttons only when its maker's own documentation says
// a person can add a remote MCP server by link. `source` is that page, or the
// page that was checked and does not say so. Checked 2026-12-29.

export type AgentApp = { name: string; source: string; sub: string } & (
  | { status: "ready"; open: { label: "settings" | "guide"; url: string } }
  /** Its maker does not say whether a link like this one works. */
  | { status: "unconfirmed" }
  /** Its maker documents no way to add one. */
  | { status: "unsupported" }
);

const CHATGPT_PLUGINS = "https://chatgpt.com/plugins";
const CLAUDE_CONNECTORS = "https://claude.ai/customize/connectors";
const GROK_BOT_APPS = "https://docs.grok.com/grok-bot/computer-and-apps";

export const PERSONAL_AGENTS: AgentApp[] = [
  {
    name: "Dots",
    status: "ready",
    // Plugins are shared between ChatGPT and dots; adding one is ChatGPT's page below.
    source: "https://help.openai.com/en/articles/20001529-dots-privacy-security-and-safety-faqs",
    sub: "Dots use your ChatGPT plugins. In ChatGPT Plugins, select plus, then Add custom MCP server, and paste the link.",
    open: { label: "settings", url: CHATGPT_PLUGINS },
  },
  {
    name: "Muse",
    status: "unconfirmed",
    source: "https://www.meta.com/help/artificial-intelligence/1687253048996149/",
    sub: "Muse can create custom connectors when you ask it to, but Meta doesn't say whether they work with a link like this one.",
  },
  {
    name: "Pana",
    status: "unconfirmed",
    source: "https://www.heypana.ai/guide/connect-an-app",
    sub: "You can ask Pana in chat to connect other apps, but its guide doesn't say whether that works with a link like this one.",
  },
  {
    name: "Grok Bot",
    status: "ready",
    source: GROK_BOT_APPS,
    sub: "In the desktop app, open Connect apps, then Add a custom connector. Choose Remote HTTPS and paste the link as Server URL.",
    // No web address is published for that screen.
    open: { label: "guide", url: `${GROK_BOT_APPS}#connect-an-app` },
  },
  {
    name: "Claude Duet",
    status: "ready",
    // Connectors set up in Claude carry over; adding one is Claude's page below.
    source: "https://support.claude.com/en/articles/17631495-get-started-with-claude-duet",
    sub: "Duet uses your Claude connectors. In Claude, select Add, then Add custom connector, and paste the link.",
    open: { label: "settings", url: CLAUDE_CONNECTORS },
  },
  {
    name: "Manus",
    status: "ready",
    source: "https://manus.im/docs/integrations/connectors",
    sub: "In Connectors, select Create, then add an MCP server by URL and paste the link.",
    open: { label: "settings", url: "https://manus.im/app?openConnectors=true" },
  },
  {
    name: "Instinct",
    status: "unsupported",
    source: "https://instinct.com/llms.txt",
    sub: "Instinct doesn't offer a way to add your own connection.",
  },
  {
    name: "ChatGPT",
    status: "ready",
    source: "https://developers.openai.com/plugins/deploy/connect-chatgpt",
    sub: "In Plugins, select plus, then Add custom MCP server, and paste the link.",
    open: { label: "settings", url: CHATGPT_PLUGINS },
  },
  {
    name: "Claude",
    status: "ready",
    source: "https://claude.com/docs/connectors/custom/add-unlisted",
    sub: "In Connectors, select Add, then Add custom connector, and paste the link.",
    open: { label: "settings", url: CLAUDE_CONNECTORS },
  },
];

export const STATUS_LABEL = {
  unconfirmed: "Not confirmed yet",
  unsupported: "Not supported yet",
} as const;

/** The guide's line on this step. The desktop app's promises one-click setup. */
export const WEB_TOOLS_INTRO = "Pick the agents you use. Each one needs the same link, pasted once.";
