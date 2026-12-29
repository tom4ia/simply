// The pieces of the shared screens that only the web target draws. English
// only, like the rest of that target.
import { detailCards, h, type ConnectionDetails } from "../shared";

export const PREVIEW_DETAILS_NOTICE =
  "Nothing was installed, so there is no dashboard to open, and any link shown here is a sample.";

/**
 * The dashboard's Settings shows both links, but not in a Mempal installed before
 * it did, and its version number doesn't tell the two apart. So only a Mempal this
 * page installed is sent there; any other gets its links here.
 */
export function whereTheLinksAre(details: ConnectionDetails): HTMLElement {
  if (details.installedHere) {
    return h("p", { class: "footnote" }, ["Your Mempal address and connection link are always in your dashboard's Settings."]);
  }
  return h("details", { class: "links" }, [h("summary", {}, ["Show my links"]), ...detailCards(details)]);
}

/** Under "Forgot your password?": a team member has no password here to reset. */
export const WEB_RESET_MEMBER_NOTE =
  "Joined someone else's team? You can't reset it here. Ask the person who invited you for a new sign-in token.";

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
