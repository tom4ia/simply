// Which apps the web Tools step lists, and the steps that connect each one.
// Data only, so the tests can read it without a browser.
//
// An app gets a guide only when its maker's own documentation says a person can
// add a remote MCP server by link. `sources` are those pages, or the page that
// was checked and does not say so. Checked 2026-12-29. The exceptions are the
// apps connected by chat (`chatSteps`): the agent is asked to make the
// connection itself, and `untested` says so until someone has seen it work.
//
// In a step, **double stars** mark a name exactly as that page spells it. Where
// a page does not name a button or field, the step says it in general words and
// a comment says so.

export type StepAction =
  | { kind: "copy"; label: string; text: string }
  | { kind: "open"; label: string; url: string };

export interface Step {
  text: string;
  note?: string;
  /** Without one, the step happens in the other app and is ticked off by hand. */
  action?: StepAction;
}

interface Listed {
  name: string;
  sources: string[];
}

export interface ReadyApp extends Listed {
  status: "ready";
  /** What to know before starting: which plans or devices it works on. */
  before?: string;
  steps: (link: string) => Step[];
  /** Another listed app that uses this same connection, in its maker's words. */
  shares?: { app: string; because: string };
}

export interface WaitingApp extends Listed {
  /** "unconfirmed": its maker does not say whether a link like this one works.
   *  "unsupported": its maker documents no way to add one. */
  status: "unconfirmed" | "unsupported";
  reason: string;
}

/** The name the connection gets inside each app. Commands use the server id, which existing installs already have. */
const NAME = "simply";
const SERVER = "mempal";
/** Coding tools list the connection under its server id, so their test message names both. */
const IN_CODE = `${NAME} (the “${SERVER}” server)`;

const CHATGPT_PLUGINS = "https://chatgpt.com/plugins";
const CLAUDE_CONNECTORS = "https://claude.ai/customize/connectors";

const copyLink = (link: string): Step => ({
  text: "Copy your simply link.",
  action: { kind: "copy", label: "Copy link", text: link },
});

// Mempal's own page (src/oauth/pages.ts), so its words are ours to quote.
const SIGN_IN: Step = {
  text: "simply's sign-in page opens. Type your simply password there and select **Connect**.",
  note: "The box says “Bearer token”. That is the password you chose for simply. If you joined someone's team, use your team sign-in token.",
};

/** Asks for the ID because only a real call to Mempal returns one (src/mcp/server.ts). */
const tryIt = (app: string, where: string, connection = NAME): Step => ({
  text: `Copy this message, then send it ${where}.`,
  note: "If the app asks for permission to use simply, allow it.",
  action: {
    kind: "copy",
    label: "Copy message",
    text: `Use ${connection} to remember this: "${app} is connected to my simply memory." Then read that memory back from simply and show me its text and its ID.`,
  },
});

/** What the person pastes into an agent that has no documented screen for adding a link. */
export const chatPrompt = (link: string): string =>
  [
    `Connect to simply, my private memory, and use it as shared memory from now on. It is a remote MCP server (Streamable HTTP): ${link}`,
    `If you can add an MCP server yourself, add it with OAuth sign-in. Otherwise connect directly over HTTP: read the server's OAuth metadata at ${new URL("/.well-known/oauth-authorization-server", link).href}, register a client with redirect http://localhost:8976/callback, use PKCE S256, and send me the sign-in link. I will sign in in my browser. If the page then fails to load, I will paste its full address here so you can take the code from it and finish.`,
    "Never ask me for my simply password. Store the tokens privately and refresh them when they expire.",
    "Then list the tools, save one short test memory, read it back, and tell me whether it worked. If you cannot make this connection, say so plainly.",
  ].join("\n\n");

/** Delete an app's `before: untested(...)` line once it has been seen working. */
const untested = (app: string) => `Not tested with ${app} yet. If ${app} says it can't connect, it won't work for now.`;

const chatSteps = (app: string) => (link: string): Step[] => [
  {
    text: "Copy this text and paste it directly into the chat.",
    action: { kind: "copy", label: "Copy text", text: chatPrompt(link) },
  },
  {
    text: `Open the sign-in link ${app} sends you. simply's sign-in page opens. Type your simply password there and select **Connect**.`,
    note: `Never type your password in the chat. ${SIGN_IN.note}`,
  },
  {
    text: "If the browser ends on a page that doesn't load, that is normal. Copy that page's full address and paste it into the chat.",
    note: `If ${app} says it is connected, skip this step.`,
  },
  tryIt(app, `to ${app}`),
];

const chatGptSteps = (link: string): Step[] => [
  copyLink(link),
  { text: "Open Plugins in ChatGPT.", action: { kind: "open", label: "Open ChatGPT", url: CHATGPT_PLUGINS } },
  { text: "Select the plus button, then **Add custom MCP server**." },
  { text: `Type **${NAME}** as the name.`, note: "You can use the same word if it asks for a description." },
  { text: "Under **Connection**, paste the link where it asks for the server URL." },
  // OpenAI says "Configure authentication for your server", without naming the choices.
  { text: "Where it asks about authentication, choose OAuth." },
  { text: "Read the warning, then select **I understand and want to continue**." },
  { text: "Select **Create as a plugin**." },
  // Neither page says at which moment the sign-in opens.
  SIGN_IN,
  { text: `Install the new ${NAME} plugin if ChatGPT hasn't already.` },
];

const CHATGPT_BEFORE =
  "Use ChatGPT in a web browser. OpenAI's help page offers this on Business, Enterprise and Edu plans, where an admin may need to allow it. If you can't find “Add custom MCP server”, your account doesn't have it.";
const CHATGPT_SOURCES = [
  "https://developers.openai.com/plugins/deploy/connect-chatgpt",
  "https://help.openai.com/en/articles/12584461-developer-mode-apps-and-full-mcp-connectors-in-chatgpt-beta",
];

const claudeSteps = (link: string): Step[] => [
  copyLink(link),
  { text: "Open Connectors in Claude.", action: { kind: "open", label: "Open Claude", url: CLAUDE_CONNECTORS } },
  { text: "Select **Add**, then **Add custom connector**." },
  { text: "Paste the link where it asks for the server URL, then select **Continue**." },
  { text: `Check the name. If the box is empty, type **${NAME}**.` },
  { text: "Where it asks how to sign in, keep the choice marked **Detected**.", note: "If none is marked, choose **OAuth** or **Sign in now**, whichever you see." },
  { text: "Select **Add**." },
  { text: `If ${NAME} shows a **Connect** button, select it.` },
  SIGN_IN,
];

const CLAUDE_BEFORE =
  "Claude's Free plan allows one custom connector. On a Team or Enterprise plan, an Owner of your organization has to add it first.";
const CLAUDE_SOURCES = ["https://claude.com/docs/connectors/custom/add-unlisted"];

export const PERSONAL_AGENTS: ReadyApp[] = [
  {
    name: "Dots",
    status: "ready",
    sources: ["https://help.openai.com/en/articles/20001529-dots-privacy-security-and-safety-faqs", ...CHATGPT_SOURCES],
    before: `Dots use the plugins in your ChatGPT account, so you add simply in ChatGPT. ${CHATGPT_BEFORE}`,
    steps: (link) => [...chatGptSteps(link), tryIt("Dots", "to your dot")],
    shares: { app: "ChatGPT", because: "Dots and ChatGPT share the same plugins." },
  },
  {
    name: "Grok Bot",
    status: "ready",
    sources: ["https://docs.grok.com/grok-bot/computer-and-apps", "https://docs.grok.com/grok-bot/mcp"],
    before: "You need the Grok Bot desktop app. The phone app can't add a connection by link.",
    steps: (link) => [
      copyLink(link),
      // No web address is published for this screen, so there is nothing to open from here.
      { text: "In the Grok Bot desktop app, choose **Connect apps** in the sidebar." },
      { text: "At the bottom, choose **Add a custom connector**." },
      { text: `In **Name**, type **${NAME}**.` },
      { text: "In **Type**, pick **Remote HTTPS**." },
      { text: "In **Server URL**, paste the link.", note: "Leave **OAuth Client ID** empty." },
      { text: "Choose **Add plugin**." },
      { text: `Open ${NAME} in **Connect apps**. If it shows **Needs auth**, choose **Authenticate**.` },
      SIGN_IN,
      tryIt("Grok Bot", `to your Bot. Type @ first and pick ${NAME}`),
    ],
  },
  {
    name: "Claude Duet",
    status: "ready",
    sources: ["https://support.claude.com/en/articles/17631495-get-started-with-claude-duet", ...CLAUDE_SOURCES],
    before: `Claude Duet uses the connectors in your Claude account, so you add simply in Claude. ${CLAUDE_BEFORE}`,
    steps: (link) => [...claudeSteps(link), tryIt("Claude Duet", "to Claude Duet")],
    shares: { app: "Claude", because: "Claude Duet uses the connectors you set up in Claude." },
  },
  {
    name: "Manus",
    status: "ready",
    // The second page names the fields. It puts them under a different menu than
    // the first, which is the newer of the two and the one followed here.
    sources: ["https://manus.im/docs/integrations/connectors", "https://manus.im/docs/integrations/custom-mcp"],
    before: "Manus doesn't document every button on this screen, so a name may differ slightly.",
    steps: (link) => [
      copyLink(link),
      { text: "Open Connectors in Manus.", action: { kind: "open", label: "Open Manus", url: "https://manus.im/app?openConnectors=true" } },
      { text: "Select **Create**, then the choice to add an MCP server by URL." },
      { text: `In **Server name**, type **${NAME}**.` },
      { text: "In **Server URL**, paste the link." },
      // The page lists "API key, Bearer token, or other credentials".
      { text: "If it asks about authentication, choose OAuth." },
      { text: "Save the new server." },
      SIGN_IN,
      tryIt("Manus", "in a new Manus task"),
    ],
  },
  {
    name: "Pana",
    status: "ready",
    // Its guide doesn't say whether it takes a link like this one. A real Pana has connected with these steps.
    sources: ["https://www.heypana.ai/guide/connect-an-app"],
    steps: chatSteps("Pana"),
  },
  {
    name: "Muse",
    status: "ready",
    // Meta's page doesn't say whether it takes a link like this one.
    sources: ["https://www.meta.com/help/artificial-intelligence/1687253048996149/"],
    before: untested("Muse"),
    steps: chatSteps("Muse"),
  },
  {
    name: "ChatGPT",
    status: "ready",
    sources: CHATGPT_SOURCES,
    before: CHATGPT_BEFORE,
    steps: (link) => [...chatGptSteps(link), tryIt("ChatGPT", `in a new conversation. Type @ first and select ${NAME}`)],
    shares: { app: "Dots", because: "Dots and ChatGPT share the same plugins." },
  },
  {
    name: "Claude",
    status: "ready",
    sources: [...CLAUDE_SOURCES, "https://claude.com/docs/connectors/getting-started"],
    before: CLAUDE_BEFORE,
    steps: (link) => [...claudeSteps(link), tryIt("Claude", "in a new Claude chat")],
    shares: { app: "Claude Duet", because: "Claude Duet uses the connectors you set up in Claude." },
  },
];

const command = (text: string, line: string, note?: string): Step => ({
  text,
  note,
  action: { kind: "copy", label: "Copy command", text: line },
});
const settings = (link: string): StepAction => ({
  kind: "copy",
  label: "Copy settings",
  text: JSON.stringify({ mcpServers: { [SERVER]: { url: link } } }, null, 2),
});
const PASTE = "Open a terminal, paste the command and press Enter.";
const MERGE = `If the file already lists other servers, add only the “${SERVER}” part next to them.`;

export const CODING_TOOLS: ReadyApp[] = [
  {
    name: "Claude Code",
    status: "ready",
    sources: ["https://code.claude.com/docs/en/mcp"],
    steps: (link) => [
      // User scope, or it would only work in the folder the command ran in.
      command("Copy the command that adds simply.", `claude mcp add --transport http ${SERVER} --scope user "${link}"`),
      { text: PASTE },
      command("Copy the command that signs you in, and run it the same way.", `claude mcp login ${SERVER}`),
      SIGN_IN,
      tryIt("Claude Code", "in a new Claude Code session", IN_CODE),
    ],
  },
  {
    name: "Codex CLI",
    status: "ready",
    sources: ["https://developers.openai.com/codex/mcp"],
    steps: (link) => [
      command("Copy the command that adds simply.", `codex mcp add ${SERVER} --url "${link}"`),
      { text: PASTE },
      command("If no sign-in page opened, copy this command and run it the same way.", `codex mcp login ${SERVER}`),
      SIGN_IN,
      tryIt("Codex", "in a new Codex session", IN_CODE),
    ],
  },
  {
    name: "Cursor",
    status: "ready",
    sources: ["https://cursor.com/docs/mcp"],
    steps: (link) => [
      { text: "Copy the settings for simply.", action: settings(link) },
      { text: "Open the file **~/.cursor/mcp.json**, paste the settings and save.", note: `Create the file if it isn't there. ${MERGE}` },
      // The page says servers are managed in Customize, not what the sign-in button is called.
      { text: `In Cursor, open **Customize** in the sidebar, find ${SERVER} and sign in.` },
      SIGN_IN,
      tryIt("Cursor", "in a new Cursor chat", IN_CODE),
    ],
  },
  {
    name: "Devin",
    status: "ready",
    sources: ["https://docs.devin.ai/desktop/cascade/mcp"],
    steps: (link) => [
      { text: "Copy the settings for simply.", action: settings(link) },
      { text: "Open the file **~/.config/devin/mcp_config.json**, paste the settings and save.", note: `Create the file if it isn't there. ${MERGE}` },
      { text: `In Devin, open **Customize**, then **MCPs**, and find ${SERVER} under **This computer**.` },
      { text: "If it shows **Needs authentication**, click **Authenticate**." },
      SIGN_IN,
      tryIt("Devin", "in a new Devin session", IN_CODE),
    ],
  },
  {
    name: "OpenCode",
    status: "ready",
    sources: ["https://opencode.ai/docs/mcp-servers/"],
    steps: (link) => [
      command("Copy the command that adds simply.", `opencode mcp add ${SERVER} --global --url "${link}"`),
      { text: PASTE },
      command("Copy the command that signs you in, and run it the same way.", `opencode mcp auth ${SERVER}`),
      SIGN_IN,
      tryIt("OpenCode", "in a new OpenCode session", IN_CODE),
    ],
  },
];

export const WAITING_APPS: WaitingApp[] = [
  {
    name: "Instinct",
    status: "unsupported",
    sources: ["https://instinct.com/llms.txt"],
    reason: "Instinct doesn't offer a way to add your own connection.",
  },
];

export const STATUS_LABEL = {
  unconfirmed: "Not confirmed yet",
  unsupported: "Not supported yet",
} as const;

/** The guide's line on this step. The desktop app's promises one-click setup. */
export const WEB_TOOLS_INTRO = "Start with the app you use most. Connect shows you every step.";
