// English copy for the web target: the desktop catalog, with only the lines a
// browser makes untrue (this computer, this app, a second window, the breach
// lookup) or that name the other project's mascot replaced.
import { IS_PREVIEW } from "../platform";
import { en } from "./en";
import type { Messages } from "./types";
import { webTextEn } from "./web-text";

export const webEn: Messages = {
  ...en,
  common: { ...en.common, continueToConnectionDetails: "Finish" },
  steps: { ...en.steps, details: "Finish" },
  value: { ...en.value, statSetup: "No download" },
  connectExisting: {
    ...en.connectExisting,
    lede: "Paste the simply web address, then enter either its password or the team sign-in token from your invitation.",
    connect: "Connect",
    lostPassword: "Forgot your password?",
    footnote: "Find the address in your invitation, or in your browser's address bar when your dashboard is open.",
    signInFootnote:
      "For a simply memory you set up yourself, Cloudflare lets us look up its address. Cloudflare handles the sign-in; simply never sees your Cloudflare password. If someone invited you to their team, you do not need a Cloudflare account: choose 'I have an address or team sign-in token.'",
    pickLedeOne: "Choose it to continue, or enter an address from an invitation.",
    unlockLede:
      "Use the password for this simply memory, or the team sign-in token from your invitation.",
  },
  password: {
    ...en.password,
    footnote: IS_PREVIEW
      ? webTextEn["preview.password"]
      : "The strength check runs in this page.",
  },
  cloudflare: {
    ...en.cloudflare,
    lede: "Cloudflare will host this new simply memory in an account you control. Sign in to an existing Cloudflare account, or create a free one.",
    signIn: "Sign in with Cloudflare",
    footnote:
      "Cloudflare handles the sign-in, and simply never sees your Cloudflare password. We use the access only for this setup, give it back when setup ends, and keep no record of you.",
    waitingTitle: "Finish signing in with Cloudflare",
    waitingLede: "Complete the sign-in or account creation. Setup continues here when it is finished. If you closed the Cloudflare window, go back and sign in again.",
  },
  // Reached only from "Forgot your password?".
  changePassword: {
    ...en.changePassword,
    signInFootnote:
      "Cloudflare handles the sign-in, and simply never sees your Cloudflare password. We use the access only for this and give it back right after.",
    waitingLede: "Finish signing in to Cloudflare in the window that just opened. This page continues by itself.",
    lostTitle: "Reset your simply password",
    lostLede:
      "This is the password you chose for simply, not your Cloudflare password. Nobody can look it up, but you can replace it. Your memories are kept.",
    lostBodySignedIn:
      "Choose a new password, then sign in to the Cloudflare account that hosts your simply memory. That is how we know it's yours.",
    lostBodySignIn:
      "First sign in to Cloudflare so we can find your simply memory. After you choose a new password, you'll sign in once more to make the change.",
    lostNotice:
      "The old password will stop working. Apps you connected with your simply link and a sign-in stay connected.",
    addressLede: "We couldn't find it in that Cloudflare account. Enter its address to set a new password.",
    addressLedeManual: "Enter the address of the simply memory you want a new password for.",
    pickTitle: "Choose a new simply password",
    pickLede: "This replaces the old one. Nobody can show it to you later, so keep your own copy.",
    saveTitle: "Save your new password",
    saveLede: "Keep a copy before you continue. After you close this page, nothing can show it to you again.",
    saveAdvice: "A password manager is the best place. Next, Cloudflare asks you to sign in, and then we make the change.",
    saveConfirm: "I've saved it, sign in and change it",
    progressTitle: "Changing your simply password",
    progressLede: "This usually takes less than two minutes. Keep this page open.",
    doneTitleLost: "Your simply password was changed",
    doneLede: "The new password works. Your memories and your simply memory's address are the same.",
    doneNeeds1: "Your simply dashboard, in any browser where you had it open.",
    doneNeeds2: "The browser extension and the Obsidian plugin.",
    doneNeeds3: "The brain command in a terminal.",
    doneNeeds4: "Any app you set up by pasting the password itself.",
    doneKept:
      "Apps you connected with your simply link and a sign-in. Each has its own access, so they keep working. Team members' sign-in tokens keep working too.",
    doneLeak:
      "If someone else knew the old password, any app they connected this way is still connected too. This page can't disconnect it.",
    failNotSentBody: "Your simply memory still has its old password, and your memories are safe. You can try again.",
    failUnsureBody:
      "We sent the change, but your simply memory hasn't confirmed it yet. Save the password below before you do anything else. It may be the one that works now. Your memories are safe.",
    failUnsureRetry:
      "It can take a few minutes, so check again first. If it still isn't accepted, try again: sending the same password twice does no harm.",
    recheckUnconfirmed: "Your simply memory doesn't accept the new password yet. Wait a minute, then check again.",
    recheckUnreachable: "We couldn't reach your simply memory, so we still don't know. Check your connection, then check again.",
  },
  progress: {
    ...en.progress,
    lede: "This usually takes a few minutes. Keep this page open while we create your simply memory; we'll show each step as it finishes.",
  },
  details: {
    ...en.details,
    allSetTitle: "You're all set",
    allSetLede: "See and search your memories in your dashboard.",
    allSetTeamLede: "Invite your team from the dashboard.",
    openDashboard: "Open your dashboard",
  },
  tools: {
    ...en.tools,
    lede: "Connect an app once, and it can save to your simply memory and read from it.",
  },
  mascot: {
    ...en.mascot,
    welcome: {
      ...en.mascot.welcome,
      intro: "Welcome to simply. Pick a door below to start.",
    },
    tools: { intro: "Copy the line for the app you use, and paste it where the row says." },
    cloudflare: {
      ...en.mascot.cloudflare,
      waiting: "Take your time with Cloudflare, I'll be here when you're back.",
    },
    rotation: { intro: "Nothing is lost. A new password gets you back in." },
    details: {
      ...en.mascot.details,
      allSetSolo: "That was the last step. Your simply memory is ready.",
      allSetTeam: "That was the last step. Your team's simply memory is ready.",
    },
  },
};
