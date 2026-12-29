// English copy for the web target: the desktop catalog, with only the lines a
// browser makes untrue (this computer, this app, a second window, the breach
// lookup) or that name the other project's mascot replaced.
import { IS_PREVIEW } from "../platform";
import { en } from "./en";
import type { Messages } from "./types";

export const webEn: Messages = {
  ...en,
  value: { ...en.value, statSetup: "No download" },
  connectExisting: {
    ...en.connectExisting,
    lede: "Paste the Mempal web address, then enter either its password or the team sign-in token from your invitation.",
    connect: "Connect",
    footnote: "Find the address in the invitation or confirmation email.",
    signInFootnote:
      "For a Mempal you set up yourself, Cloudflare lets us look up its address. Cloudflare handles the sign-in; Mempal never sees your Cloudflare password. If someone invited you to their team, you do not need a Cloudflare account: choose 'I have an address or team sign-in token.'",
    pickLedeOne: "Choose it to continue, or enter an address from an invitation.",
    unlockLede:
      "Use the password for this Mempal, or the team sign-in token from your invitation.",
  },
  password: {
    ...en.password,
    footnote: IS_PREVIEW
      ? "Preview: what you type stays in this page. It is not saved or sent."
      : "The strength check runs in this page.",
  },
  cloudflare: {
    ...en.cloudflare,
    lede: "Cloudflare will host this new Mempal in an account you control. Sign in to an existing Cloudflare account, or create a free one.",
    signIn: "Sign in with Cloudflare",
    footnote:
      "Cloudflare handles the sign-in, and Mempal never sees your Cloudflare password. We use the access only for this setup, give it back when setup ends, and keep no record of you.",
    waitingTitle: "Finish signing in with Cloudflare",
    waitingLede: "Complete the sign-in or account creation. Setup continues here when it is finished.",
  },
  progress: {
    ...en.progress,
    lede: "This usually takes a few minutes. Keep this page open while we create your Mempal; we'll show each step as it finishes.",
  },
  details: {
    ...en.details,
    allSetLede: "Save these two links if you plan to connect more devices or AI apps.",
  },
  mascot: {
    ...en.mascot,
    welcome: {
      ...en.mascot.welcome,
      intro: "Welcome to Mempal. Pick a door below to start.",
    },
    tools: { intro: "Copy the line for the app you use, and paste it where the row says." },
    cloudflare: {
      ...en.mascot.cloudflare,
      waiting: "Take your time with Cloudflare, I'll be here when you're back.",
    },
    details: {
      ...en.mascot.details,
      allSetSolo: "You're all set. Save these two links before you close this page.",
    },
  },
};
