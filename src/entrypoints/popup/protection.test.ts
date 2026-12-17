import { expect, it } from "vitest";
import { createTabObservationState, recordHeaderRemoval, recordObservedRequest } from "../../shared/requestObservation";
import { applyRequestHeaderRestriction } from "../../shared/requestRestriction";
import { explainDecision } from "./protection";

it.each([
  [[], "no cookies or referring page address"],
  [["Cookie"], "removed cookies."],
  [["REFERER"], "removed the referring page address."],
  [["cookie", "Referer"], "removed cookies and the referring page address."],
] as const)("explains only the headers actually removed from %j", (names, expected) => {
  const state = createTabObservationState(1, "https://example.com");
  recordObservedRequest(state, {
    requestId: "one", tabId: 1, frameId: 0, timestamp: 10,
    requestUrl: "https://functional.sentry.io/api", requestType: "script",
  });
  const sample = () => [...state.requestSamples.values()][0][0];
  expect(explainDecision(sample())).toContain("couldn’t be verified");
  const headers = [...names, "Accept"].map(name => ({ name, value: "private-value" }));
  const filtered = applyRequestHeaderRestriction(headers, { removeHeaders: ["cookie", "referer"] });
  recordHeaderRemoval(state, "one", 11, headers, filtered);
  expect(explainDecision(sample())).toContain(expected);
  expect(JSON.stringify(sample())).not.toContain("private-value");
});

it("distinguishes a site exception from a global override and an unknown origin", () => {
  const relationship = "unknown";
  expect(explainDecision({ reason: "site-allow", relationship })).toContain("this site");
  expect(explainDecision({ reason: "global-user-allow", relationship })).toContain("every site");
  expect(explainDecision({ reason: "first-party-default", relationship })).toContain("couldn’t confirm");
});
