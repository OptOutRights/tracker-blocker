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
    expect(action, entity).not.toBeNull();
    if (!action) throw new Error(entity);
    const url = new URL(action.url);
    expect(url.protocol).toBe("https:");
    expect(url.search + url.hash + url.username + url.password).toBe("");
    if (url.hostname !== "optoutrights.org") {
      expect(action.instructions).toContain(url.hostname);
    }
  }
});

it("keeps browser opt-outs distinct from account deletion", () => {
  expect(privacyRights("Fullstory")?.url).toBe("https://www.fullstory.com/optout/");
  expect(privacyRights("Snap")?.url).toContain("https://help.snapchat.com/");
});
