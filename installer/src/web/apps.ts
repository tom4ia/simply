// Which apps the web Tools step lists, and the steps that connect each one.
// No screen code, so the tests can read it without a browser. Text comes from
// `i18n/web-text.ts` each time it is asked for, in the language showing then.
//
// An app gets a guide only when its maker's own documentation says a person can
// add a remote MCP server by link. `sources` are those pages, or the page that
// was checked and does not say so. Checked 2026-12-29. The exceptions are the
// apps connected by chat (`chatSteps`): the agent is asked to make the
// connection itself, and `untested` says so until someone has seen it work.
//
// Where a page does not name a button or field, the step says it in general words
// and a comment says so.

import { FIRST_WORKER_NAME } from "../cloudflare/names";
import { w } from "../i18n/web-text";

export type StepAction =
  | { kind: "copy"; label: string; text: string }
  | { kind: "open"; label: string; url: string };

export interface Step {
  text: string;
  note?: string;
  /** Without one, the step happens in the other app and is ticked off by hand. */
  action?: StepAction;
  /** The step where simply's own sign-in page opens. Each guide has one. */
  signsIn?: true;
}

interface Listed {
  name: string;
  sources: string[];
}

export interface ReadyApp extends Listed {
  status: "ready";
  /** What to know before starting: which plans or devices it works on. */
  readonly before?: string;
  steps: (link: string) => Step[];
  /** Another listed app that uses this same connection, in its maker's words. */
  readonly shares?: { app: string; because: string };
}

export interface WaitingApp extends Listed {
  /** "unconfirmed": its maker does not say whether a link like this one works.
   *  "unsupported": its maker documents no way to add one. */
  status: "unconfirmed" | "unsupported";
  readonly reason: string;
}

/** The name the connection gets inside each app. */
const NAME = "simply";
/**
 * The id commands and settings files use. An install from before the rename
 * keeps the id its connections already have, so a second guide adds no duplicate.
 */
const serverId = (link: string) =>
  new URL(link).hostname.startsWith(`${FIRST_WORKER_NAME}.`) ? FIRST_WORKER_NAME : NAME;
/** Coding tools list the connection under its server id, so their test message names it when it differs. */
const inCode = (link: string) => {
  const server = serverId(link);
  return server === NAME ? NAME : w("step.inCode", { name: NAME, server });
};

const CHATGPT_PLUGINS = "https://chatgpt.com/plugins";
const CLAUDE_CONNECTORS = "https://claude.ai/customize/connectors";

const copyLink = (link: string): Step => ({
  text: w("step.copyLink"),
  action: { kind: "copy", label: w("step.copyLinkButton"), text: link },
});

// simply's own page (src/oauth/pages.ts), so its words are ours to quote.
const signIn = (): Step => ({ text: w("step.signIn"), note: w("step.signInNote"), signsIn: true });

/** Asks for the ID because only a real call to simply returns one (src/mcp/server.ts). */
const tryIt = (app: string, where: string, connection = NAME): Step => ({
  text: w("step.tryIt", { where }),
  note: w("step.tryItNote"),
  action: { kind: "copy", label: w("step.tryItButton"), text: w("step.tryItMessage", { connection, app }) },
});

/** What the person pastes into an agent that has no documented screen for adding a link. */
export const chatPrompt = (link: string): string =>
  [
    w("chat.prompt1", { link }),
    w("chat.prompt2", { metadata: new URL("/.well-known/oauth-authorization-server", link).href }),
    w("chat.prompt3"),
    w("chat.prompt4"),
  ].join("\n\n");

/** Delete an app's `before` that uses this once it has been seen working. */
const untested = (app: string) => w("chat.untested", { app });

const chatSteps = (app: string) => (link: string): Step[] => [
  { text: w("chat.copy"), action: { kind: "copy", label: w("chat.copyButton"), text: chatPrompt(link) } },
  { text: w("chat.signIn", { app }), note: w("chat.signInNote", { note: w("step.signInNote") }), signsIn: true },
  { text: w("chat.pasteBack"), note: w("chat.pasteBackNote", { app }) },
  tryIt(app, w("where.app", { app })),
];

const chatGptSteps = (link: string): Step[] => [
  copyLink(link),
  { text: w("chatgpt.open"), action: { kind: "open", label: w("chatgpt.openButton"), url: CHATGPT_PLUGINS } },
  { text: w("chatgpt.add") },
  { text: w("step.typeName", { name: NAME }), note: w("step.typeNameNote") },
  { text: w("chatgpt.paste") },
  // OpenAI says "Configure authentication for your server", without naming the choices.
  { text: w("chatgpt.oauth") },
  { text: w("chatgpt.warning") },
  { text: w("chatgpt.create") },
  // Neither page says at which moment the sign-in opens.
  signIn(),
  { text: w("chatgpt.install", { name: NAME }) },
];

const CHATGPT_SOURCES = [
  "https://developers.openai.com/plugins/deploy/connect-chatgpt",
  "https://help.openai.com/en/articles/12584461-developer-mode-apps-and-full-mcp-connectors-in-chatgpt-beta",
];

const claudeSteps = (link: string): Step[] => [
  copyLink(link),
  { text: w("claude.open"), action: { kind: "open", label: w("claude.openButton"), url: CLAUDE_CONNECTORS } },
  { text: w("claude.add") },
  { text: w("claude.paste") },
  { text: w("claude.name", { name: NAME }) },
  { text: w("claude.detected"), note: w("claude.detectedNote") },
  { text: w("claude.confirm") },
  { text: w("claude.connect", { name: NAME }) },
  signIn(),
];

const CLAUDE_SOURCES = ["https://claude.com/docs/connectors/custom/add-unlisted"];

export const PERSONAL_AGENTS: ReadyApp[] = [
  {
    name: "Dots",
    status: "ready",
    sources: ["https://help.openai.com/en/articles/20001529-dots-privacy-security-and-safety-faqs", ...CHATGPT_SOURCES],
    get before() { return w("dots.before", { rest: w("chatgpt.before") }); },
    steps: (link) => [...chatGptSteps(link), tryIt("Dots", w("dots.where"))],
    get shares() { return { app: "ChatGPT", because: w("dots.shared") }; },
  },
  {
    name: "Grok Bot",
    status: "ready",
    sources: ["https://docs.grok.com/grok-bot/computer-and-apps", "https://docs.grok.com/grok-bot/mcp"],
    get before() { return w("grok.before"); },
    steps: (link) => [
      copyLink(link),
      // No web address is published for this screen, so there is nothing to open from here.
      { text: w("grok.open") },
      { text: w("grok.add") },
      { text: w("step.inNameField", { field: "Name", name: NAME }) },
      { text: w("grok.type") },
      { text: w("step.inUrlField"), note: w("grok.urlNote") },
      { text: w("grok.save") },
      { text: w("grok.authenticate", { name: NAME }) },
      signIn(),
      tryIt("Grok Bot", w("grok.where", { name: NAME })),
    ],
  },
  {
    name: "Claude Duet",
    status: "ready",
    sources: ["https://support.claude.com/en/articles/17631495-get-started-with-claude-duet", ...CLAUDE_SOURCES],
    get before() { return w("duet.before", { rest: w("claude.before") }); },
    steps: (link) => [...claudeSteps(link), tryIt("Claude Duet", w("where.app", { app: "Claude Duet" }))],
    get shares() { return { app: "Claude", because: w("duet.shared") }; },
  },
  {
    name: "Manus",
    status: "ready",
    // The second page names the fields. It puts them under a different menu than
    // the first, which is the newer of the two and the one followed here.
    sources: ["https://manus.im/docs/integrations/connectors", "https://manus.im/docs/integrations/custom-mcp"],
    get before() { return w("manus.before"); },
    steps: (link) => [
      copyLink(link),
      { text: w("manus.open"), action: { kind: "open", label: w("manus.openButton"), url: "https://manus.im/app?openConnectors=true" } },
      { text: w("manus.add") },
      { text: w("step.inNameField", { field: "Server name", name: NAME }) },
      { text: w("step.inUrlField") },
      // The page lists "API key, Bearer token, or other credentials".
      { text: w("manus.oauth") },
      { text: w("manus.save") },
      signIn(),
      tryIt("Manus", w("manus.where")),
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
    get before() { return untested("Muse"); },
    steps: chatSteps("Muse"),
  },
  {
    name: "ChatGPT",
    status: "ready",
    sources: CHATGPT_SOURCES,
    get before() { return w("chatgpt.before"); },
    steps: (link) => [...chatGptSteps(link), tryIt("ChatGPT", w("chatgpt.where", { name: NAME }))],
    get shares() { return { app: "Dots", because: w("dots.shared") }; },
  },
  {
    name: "Claude",
    status: "ready",
    sources: [...CLAUDE_SOURCES, "https://claude.com/docs/connectors/getting-started"],
    get before() { return w("claude.before"); },
    steps: (link) => [...claudeSteps(link), tryIt("Claude", w("claude.where"))],
    get shares() { return { app: "Claude Duet", because: w("duet.shared") }; },
  },
];

const command = (text: string, line: string, note?: string): Step => ({
  text,
  note,
  action: { kind: "copy", label: w("code.copyCommand"), text: line },
});
const settings = (link: string): StepAction => ({
  kind: "copy",
  label: w("code.copySettings"),
  text: JSON.stringify({ mcpServers: { [serverId(link)]: { url: link } } }, null, 2),
});
const paste = (): Step => ({ text: w("code.paste") });
const intoFile = (file: string, link: string): Step => ({ text: w("code.file", { file }), note: w("code.fileNote", { server: serverId(link) }) });

export const CODING_TOOLS: ReadyApp[] = [
  {
    name: "Claude Code",
    status: "ready",
    sources: ["https://code.claude.com/docs/en/mcp"],
    steps: (link) => [
      // User scope, or it would only work in the folder the command ran in.
      command(w("code.add"), `claude mcp add --transport http ${serverId(link)} --scope user "${link}"`),
      paste(),
      command(w("code.signIn"), `claude mcp login ${serverId(link)}`),
      signIn(),
      tryIt("Claude Code", w("code.where", { app: "Claude Code" }), inCode(link)),
    ],
  },
  {
    name: "Codex CLI",
    status: "ready",
    sources: ["https://developers.openai.com/codex/mcp"],
    steps: (link) => [
      command(w("code.add"), `codex mcp add ${serverId(link)} --url "${link}"`),
      paste(),
      command(w("code.signInIfNeeded"), `codex mcp login ${serverId(link)}`),
      signIn(),
      tryIt("Codex", w("code.where", { app: "Codex" }), inCode(link)),
    ],
  },
  {
    name: "Cursor",
    status: "ready",
    sources: ["https://cursor.com/docs/mcp"],
    steps: (link) => [
      { text: w("code.settings"), action: settings(link) },
      intoFile("~/.cursor/mcp.json", link),
      // The page says servers are managed in Customize, not what the sign-in button is called.
      { text: w("cursor.signIn", { server: serverId(link) }) },
      signIn(),
      tryIt("Cursor", w("cursor.where"), inCode(link)),
    ],
  },
  {
    name: "Devin",
    status: "ready",
    sources: ["https://docs.devin.ai/desktop/cascade/mcp"],
    steps: (link) => [
      { text: w("code.settings"), action: settings(link) },
      intoFile("~/.config/devin/mcp_config.json", link),
      { text: w("devin.find", { server: serverId(link) }) },
      { text: w("devin.authenticate") },
      signIn(),
      tryIt("Devin", w("code.where", { app: "Devin" }), inCode(link)),
    ],
  },
  {
    name: "OpenCode",
    status: "ready",
    sources: ["https://opencode.ai/docs/mcp-servers/"],
    steps: (link) => [
      command(w("code.add"), `opencode mcp add ${serverId(link)} --global --url "${link}"`),
      paste(),
      command(w("code.signIn"), `opencode mcp auth ${serverId(link)}`),
      signIn(),
      tryIt("OpenCode", w("code.where", { app: "OpenCode" }), inCode(link)),
    ],
  },
];

export const WAITING_APPS: WaitingApp[] = [
  {
    name: "Instinct",
    status: "unsupported",
    sources: ["https://instinct.com/llms.txt"],
    get reason() { return w("instinct.reason"); },
  },
];
