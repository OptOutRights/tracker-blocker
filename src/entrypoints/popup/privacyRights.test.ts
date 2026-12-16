import { expect, it } from "vitest";
import catalog from "../../data/trackerCatalog.json";
import { privacyRights } from "./privacyRights";

it("routes brokers and parent companies to the corresponding public tool", () => {
  expect(privacyRights("LiveRamp")?.destination).toBe("Broker Directory");
  expect(privacyRights("LinkedIn")?.instructions).toContain("Microsoft / LinkedIn");
  expect(privacyRights("Google")?.destination).toBe("Rights Center");
});

it("only offers fixed destinations for reviewed catalog names", () => {
  for (const name of ["Google.example", "unknown", "constructor", ""]) {
    expect(privacyRights(name)).toBeNull();
  }
  for (const { entity } of catalog) {
    const action = privacyRights(entity);
    if (action) expect(action.url).toMatch(/^https:\/\/optoutrights\.org\/(broker-directory|rights-center)$/);
  }
});
