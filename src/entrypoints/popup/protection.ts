import type { RequestAttemptExplanation } from "../../shared/requestObservation";

type Evidence = Pick<RequestAttemptExplanation, "reason" | "relationship" | "removedHeaders">;

export function explainDecision({ reason, relationship, removedHeaders }: Evidence): string {
  switch (reason) {
    case "site-paused": return "You paused protection for this site.";
    case "site-allow": return "You allowed this domain on this site.";
    case "global-user-block": return "You chose to block this domain on every site.";
    case "global-user-allow": return "You chose to allow this domain on every site.";
    case "easyprivacy-exception": return "An exception in the EasyPrivacy list lets this request through.";
    case "easyprivacy-block": return "This request matched a tracking rule in the EasyPrivacy list.";
    case "catalog-block": return "Tracker Blocker recognizes this service as a likely tracker.";
    case "catalog-allow": return "Tracker Blocker lets this service through to help the page work.";
    case "first-party-default": return relationship === "first-party"
      ? "The request stayed on this site and no blocking rule applied."
      : "Tracker Blocker couldn’t confirm this was a third-party request.";
    case "no-supported-match": return "No active blocking or restriction rule matched this request.";
    case "main-frame-automatic-disabled": return "Tracker Blocker lets the main page load unless you block it yourself.";
    case "settings-unavailable": return "Tracker Blocker couldn’t load your settings, so it let this request through.";
    case "catalog-restrict": {
      const why = "The site may need this service, so Tracker Blocker let the request through. ";
      if (!removedHeaders) return why + "Header changes couldn’t be verified.";
      const { cookie, referer } = removedHeaders;
      if (cookie && referer) return why + "It removed cookies and the referring page address.";
      if (cookie) return why + "It removed cookies.";
      if (referer) return why + "It removed the referring page address.";
      return why + "There were no cookies or referring page address to remove.";
    }
  }
}
