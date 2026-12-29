// The pieces of the shared screens that only the web target draws. English
// only, like the rest of that target.
import { h } from "../shared";

export const PREVIEW_DETAILS_NOTICE =
  "These are sample links. Nothing was installed, so they do not open or connect to anything.";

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
