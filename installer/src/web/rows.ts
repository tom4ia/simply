// The pieces of the shared screens that only the web target draws.
import { w } from "../i18n/web-text";
import { detailCards, h, type ConnectionDetails } from "../shared";

/**
 * The dashboard's Settings shows both links, but not in a Mempal installed before
 * it did, and its version number doesn't tell the two apart. So only a Mempal this
 * page installed is sent there; any other gets its links here.
 */
export function whereTheLinksAre(details: ConnectionDetails): HTMLElement {
  if (details.installedHere) {
    return h("p", { class: "footnote" }, [w("links.inSettings")]);
  }
  return h("details", { class: "links" }, [h("summary", {}, [w("links.show")]), ...detailCards(details)]);
}

/** The MIT credit, in the landing page's words. */
export function attribution(): HTMLElement {
  const external = { target: "_blank", rel: "noopener noreferrer" };
  return h("p", { class: "footnote attribution" }, [
    w("credit.builtOn"),
    h("a", { href: "https://github.com/rahilp/second-brain-cloudflare", ...external }, ["Second Brain"]),
    w("credit.by"),
    h("a", { href: "/LICENSE.txt", ...external }, [w("credit.license")]),
    w("credit.notAffiliated"),
  ]);
}
