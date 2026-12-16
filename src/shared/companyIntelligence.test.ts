import { expect, it } from "vitest";
import { companyInfo } from "./companyIntelligence";
import { TRACKER_CATALOG } from "./trackerCatalog";

it("describes each catalog service without treating delivery as analytics", () => {
  for (const { entity, category } of TRACKER_CATALOG) {
    const info = companyInfo(entity, [category]);
    expect(info.activity).toBeTruthy();
    expect(info.risks[0]).toBeTruthy();
  }
  expect(companyInfo("Cloudflare", ["cdn"]).activity).toBe("Content delivery");
  expect(companyInfo("Google", ["analytics", "analytics"]).activity).toBe("Analytics");
});

it("distinguishes verified broker records, ownership and unknown status", () => {
  expect(companyInfo("LiveRamp", ["advertising"])).toMatchObject({
    activity: "Identity matching", registration: 1089,
  });
  expect(companyInfo("LinkedIn", ["social"]).affiliation).toContain("Microsoft");
  expect(companyInfo("The Trade Desk", ["advertising"]).registration).toBeUndefined();
  expect(companyInfo("LiveRamp.example", ["unknown"]).registration).toBeUndefined();
});
