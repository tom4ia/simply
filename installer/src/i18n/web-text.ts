// Text only the web target has: what its Cloudflare calls can say, and the
// connect guides. The screens it shares with the desktop app are in `en.ts`,
// `web-en.ts` and `es.ts`.
//
// In a guide, **double stars** mark a name exactly as that app's own page spells
// it, so it is the same in every language unless its maker publishes another.
import { fill, getLocale, inCurrentLanguage, remember } from "./locale";
import { webTextEs } from "./web-text-es";

export const webTextEn = {
  // Signing in to Cloudflare
  "error.denied": "Cloudflare sign-in was not completed. Try again.",
  "error.popupBlocked": "Your browser blocked the Cloudflare window. Allow pop-ups for this page, then try again.",
  "error.expired": "Your Cloudflare sign-in expired. Please sign in again.",
  "error.signInFirst": "Please sign in to Cloudflare first.",
  "error.accountsUnread": "You signed in, but we couldn't read your Cloudflare accounts. Try signing in again.",
  "error.noAccount":
    "This Cloudflare sign-in does not have an account where a simply memory can be created. Create or choose a Cloudflare account, then sign in again.",
  "callback.done": "You're signed in. You can close this window and go back to simply.",
  "callback.denied": "Sign-in was not completed. You can close this window and go back to simply.",

  // Creating
  "error.choosePassword": "Choose a password first.",
  "error.shortPassword": "Use at least {count} characters.",
  "error.existing": "We found your existing simply memory. Connect to it with its password or a team sign-in token.",
  // “Edit” and “Authorize” are in English on Cloudflare's own page, so they are in every language here.
  "existing.another": "Use another Cloudflare account",
  "existing.anotherHow":
    "You'll sign in again. On Cloudflare's page, select “Edit” to choose another account, then “Authorize”.",
  "existing.oneAccount":
    "If you only see one account, sign out of Cloudflare in this browser, then try again with another login.",
  "error.conflict":
    "This Cloudflare account already contains {resource} with the name this installer needs. Nothing was changed. Choose another account or go back.",
  "resource.memoryStorage": "memory storage",
  "resource.smartSearch": "a smart search index",
  "resource.webApp": "a web app",
  "error.stopped":
    "Setup stopped while creating your simply memory. {detail} Sign in again to continue where it stopped.",
  "error.sentence": "{message}.",
  // The browser's own words for a download that failed. They are always English.
  "error.browser": "{message}",
  "error.notAnswering": "Your new simply memory is not answering yet.",
  "error.couldNotSave": "Your new simply memory could not save a test memory.",
  "error.teamModeOff": "Your simply memory is installed, but team mode could not be turned on.",
  "error.downloadMissing": "the simply memory download is missing",

  // What Cloudflare answered
  "cloudflare.said": 'Cloudflare said: "{message}"',
  "cloudflare.refused": "Cloudflare refused the sign-in",
  "cloudflare.unreachable": "Could not reach Cloudflare",
  "cloudflare.missing": "Cloudflare returned no {what}",
  "cloudflare.accountList": "account list",
  "cloudflare.webAddress": "web address",
  "cloudflare.database": "database",
  "cloudflare.keyValueStore": "key-value store",
  "cloudflare.searchSettings": "search index settings",
  "cloudflare.uploadSession": "upload session",
  "cloudflare.uploadToken": "upload token",
  "cloudflare.uploadUnfinished": "Cloudflare did not finish the upload",

  // Finding and connecting
  "error.searchFailed": "We couldn't search this Cloudflare account right now. Paste your simply address instead.",
  "error.noWebAddress": "We couldn't find a web address for this Cloudflare account. Paste your simply address instead.",
  "error.emptyPassword": "Enter the simply password or the team sign-in token from your invitation.",
  "error.wrongPassword":
    "That password or team sign-in token does not work for this simply memory. Check the invitation or password and try again.",
  "error.notASimply":
    "We couldn't find a simply memory at that address. Check the link in your invitation, or the address of your dashboard, then try again.",
  "error.unreachable": "We couldn't reach that address. Check it and your internet connection, then try again.",
  "error.badAddress":
    "That doesn't look like a complete web address. Paste the full address from your other computer or team invitation.",
  "error.http":
    "That address starts with http, not https. Your password would travel unencrypted. Check the address: it should begin with https://.",
  "error.teamMode": "We couldn't turn on team mode. Check your connection, then try again.",
  "error.notConnected": "No simply memory is connected.",

  // Resetting the password
  "error.notInAccount":
    "We didn't find this simply memory in the Cloudflare account you signed in to. Sign in to the account that hosts it. If someone invited you to their team, ask them for a new sign-in token instead.",
  "error.notResettable":
    "This page can only reset a simply memory whose address looks like mempal.your-name.workers.dev. For any other address, open your simply memory's Worker in the Cloudflare dashboard, go to Settings, then Variables and Secrets, edit AUTH_TOKEN, type your new password as its value, and choose Deploy. Then come back and connect with it.",
  "error.loadFailed": "We couldn't load what this needs. Check your connection.",
  "error.notAllowed": "Cloudflare did not allow the change. Sign in again with the account that hosts this simply memory.",
  "error.cloudflareUnreachable": "We couldn't reach Cloudflare. Check your connection.",
  "error.notAccepted": "Your simply memory has not accepted the new password yet.",
  "reset.member":
    "Joined someone else's team? You can't reset it here. Ask the person who invited you for a new sign-in token.",

  // The preview build
  "preview.bar": "Preview: nothing is installed",
  "preview.noDashboard": "Preview: there is no dashboard to open, because nothing was installed.",
  "preview.details": "Nothing was installed, so there is no dashboard to open, and any link shown here is a sample.",
  "preview.password": "Preview: what you type stays in this page. It is not saved or sent.",
  "preview.account": "Sample account {n}",
  "preview.stopped": "Setup stopped while creating your simply memory. Try again.",
  "preview.enterAddress": "Enter your simply memory's address.",
  "preview.notAllowed": "Cloudflare did not allow the change.",

  // Around the screens
  "language.label": "Language",
  "links.inSettings": "Your simply address and connection link are always in your dashboard's Settings.",
  "links.show": "Show my links",
  "credit.license": "MIT licensed",
  "credit.notAffiliated": ". Not affiliated with Cloudflare.",

  // The list of apps
  "guide.intro": "Start with the app you use most. Connect shows you every step.",
  "guide.personalAgents": "Personal agents",
  "guide.codingTools": "Coding tools",
  "guide.notReady": "Not ready yet",
  "guide.unconfirmed": "Not confirmed yet",
  "guide.unsupported": "Not supported yet",
  "guide.markedWorking": "You marked it working",
  "guide.coveredBy": "Covered by {app}",
  "guide.started": "Started",
  "guide.notStarted": "Not started",
  "guide.close": "Close",
  "guide.showSteps": "Show steps",
  "guide.continue": "Continue",
  "guide.connect": "Connect",
  "guide.howTo": "How to connect {app}",
  "guide.goToStep": "Go to step {n}",
  "guide.step": "Step {n}: ",
  "guide.stepDone": "Step {n}, done: ",
  "guide.textToCopy": "Text to copy",
  "guide.copyAgain": "{copied}. Copy again",
  "guide.copyFailed": "Copying didn't work. Select the text above and copy it yourself.",
  "guide.next": "Done, next step",
  "guide.works": "Yes, it works",
  "guide.saidWorks": "You marked {app} as working.",
  "guide.didItReply": "Did it reply with that sentence and an ID?",
  "guide.didItReplyNote":
    "Then {app} can save to your simply memory and read from it. If it can't find simply, go back to step {n} and make sure you signed in.",
  "guide.startAgain": "It stopped working, start again",

  // Steps several apps share
  "step.copyLink": "Copy your simply link.",
  "step.copyLinkButton": "Copy link",
  "step.signIn": "simply's sign-in page opens. Type your simply password there and select **Connect**.",
  "step.signInNote":
    "The box says “Bearer token”. That is the password you chose for simply. If you joined someone's team, use your team sign-in token.",
  "step.tryIt": "Copy this message, then send it {where}.",
  "step.tryItNote": "If the app asks for permission to use simply, allow it.",
  "step.tryItButton": "Copy message",
  "step.tryItMessage":
    'Use {connection} to remember this: "{app} is connected to my simply memory." Then read that memory back from simply and show me its text and its ID.',
  "step.inCode": "{name} (the “{server}” server)",
  "step.typeName": "Type **{name}** as the name.",
  "step.typeNameNote": "You can use the same word if it asks for a description.",
  "step.inNameField": "In **{field}**, type **{name}**.",
  "step.inUrlField": "In **Server URL**, paste the link.",

  // Agents connected by asking them in the chat
  "chat.prompt1":
    "Connect to simply, my private memory, and use it as shared memory from now on. It is a remote MCP server (Streamable HTTP): {link}",
  "chat.prompt2":
    "If you can add an MCP server yourself, add it with OAuth sign-in. Otherwise connect directly over HTTP: read the server's OAuth metadata at {metadata}, register a client with redirect http://localhost:8976/callback, use PKCE S256, and send me the sign-in link. I will sign in in my browser. If the page then fails to load, I will paste its full address here so you can take the code from it and finish.",
  "chat.prompt3": "Never ask me for my simply password. Store the tokens privately and refresh them when they expire.",
  "chat.prompt4":
    "Then list the tools, save one short test memory, read it back, and tell me whether it worked. If you cannot make this connection, say so plainly.",
  "chat.untested": "Not tested with {app} yet. If {app} says it can't connect, it won't work for now.",
  "chat.copy": "Copy this text and paste it directly into the chat.",
  "chat.copyButton": "Copy text",
  "chat.signIn":
    "Open the sign-in link {app} sends you. simply's sign-in page opens. Type your simply password there and select **Connect**.",
  "chat.signInNote": "Never type your password in the chat. {note}",
  "chat.pasteBack":
    "If the browser ends on a page that doesn't load, that is normal. Copy that page's full address and paste it into the chat.",
  "chat.pasteBackNote": "If {app} says it is connected, skip this step.",
  "where.app": "to {app}",

  "chatgpt.before":
    "Use ChatGPT in a web browser. OpenAI's help page offers this on Business, Enterprise and Edu plans, where an admin may need to allow it. If you can't find “Add custom MCP server”, your account doesn't have it.",
  "chatgpt.open": "Open Plugins in ChatGPT.",
  "chatgpt.openButton": "Open ChatGPT",
  "chatgpt.add": "Select the plus button, then **Add custom MCP server**.",
  "chatgpt.paste": "Under **Connection**, paste the link where it asks for the server URL.",
  "chatgpt.oauth": "Where it asks about authentication, choose OAuth.",
  "chatgpt.warning": "Read the warning, then select **I understand and want to continue**.",
  "chatgpt.create": "Select **Create as a plugin**.",
  "chatgpt.install": "Install the new {name} plugin if ChatGPT hasn't already.",
  "chatgpt.where": "in a new conversation. Type @ first and select {name}",
  "dots.before": "Dots use the plugins in your ChatGPT account, so you add simply in ChatGPT. {rest}",
  "dots.where": "to your dot",
  "dots.shared": "Dots and ChatGPT share the same plugins.",

  "claude.before":
    "Claude's Free plan allows one custom connector. On a Team or Enterprise plan, an Owner of your organization has to add it first.",
  "claude.open": "Open Connectors in Claude.",
  "claude.openButton": "Open Claude",
  "claude.add": "Select **Add**, then **Add custom connector**.",
  "claude.paste": "Paste the link where it asks for the server URL, then select **Continue**.",
  "claude.name": "Check the name. If the box is empty, type **{name}**.",
  "claude.detected": "Where it asks how to sign in, keep the choice marked **Detected**.",
  "claude.detectedNote": "If none is marked, choose **OAuth** or **Sign in now**, whichever you see.",
  "claude.confirm": "Select **Add**.",
  "claude.connect": "If {name} shows a **Connect** button, select it.",
  "claude.where": "in a new Claude chat",
  "duet.before": "Claude Duet uses the connectors in your Claude account, so you add simply in Claude. {rest}",
  "duet.shared": "Claude Duet uses the connectors you set up in Claude.",

  "grok.before": "You need the Grok Bot desktop app. The phone app can't add a connection by link.",
  "grok.open": "In the Grok Bot desktop app, choose **Connect apps** in the sidebar.",
  "grok.add": "At the bottom, choose **Add a custom connector**.",
  "grok.type": "In **Type**, pick **Remote HTTPS**.",
  "grok.urlNote": "Leave **OAuth Client ID** empty.",
  "grok.save": "Choose **Add plugin**.",
  "grok.authenticate": "Open {name} in **Connect apps**. If it shows **Needs auth**, choose **Authenticate**.",
  "grok.where": "to your Bot. Type @ first and pick {name}",

  "manus.before": "Manus doesn't document every button on this screen, so a name may differ slightly.",
  "manus.open": "Open Connectors in Manus.",
  "manus.openButton": "Open Manus",
  "manus.add": "Select **Create**, then the choice to add an MCP server by URL.",
  "manus.oauth": "If it asks about authentication, choose OAuth.",
  "manus.save": "Save the new server.",
  "manus.where": "in a new Manus task",

  // Coding tools
  "code.add": "Copy the command that adds simply.",
  "code.paste": "Open a terminal, paste the command and press Enter.",
  "code.signIn": "Copy the command that signs you in, and run it the same way.",
  "code.signInIfNeeded": "If no sign-in page opened, copy this command and run it the same way.",
  "code.copyCommand": "Copy command",
  "code.settings": "Copy the settings for simply.",
  "code.copySettings": "Copy settings",
  "code.file": "Open the file **{file}**, paste the settings and save.",
  "code.fileNote":
    "Create the file if it isn't there. If the file already lists other servers, add only the “{server}” part next to them.",
  "code.where": "in a new {app} session",
  "cursor.signIn": "In Cursor, open **Customize** in the sidebar, find {server} and sign in.",
  "cursor.where": "in a new Cursor chat",
  "devin.find": "In Devin, open **Customize**, then **MCPs**, and find {server} under **This computer**.",
  "devin.authenticate": "If it shows **Needs authentication**, click **Authenticate**.",
  "instinct.reason": "Instinct doesn't offer a way to add your own connection.",
};

export type WebKey = keyof typeof webTextEn;

/** Web-only text, by key, in the language showing. */
export function w(key: WebKey, params: Record<string, string> = {}): string {
  const text = fill((getLocale() === "es" ? webTextEs : webTextEn)[key], params);
  return remember(text, () =>
    w(key, Object.fromEntries(Object.entries(params).map(([name, value]) => [name, inCurrentLanguage(value)]))),
  );
}
