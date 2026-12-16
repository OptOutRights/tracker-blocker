import { describe, expect, it } from "vitest";

import type { ObservedRequestRow } from "../../shared/requestObservation";
import {
  formatActionSummary,
  formatCatalogBasis,
  formatCompactActionSummary,
  formatRuleSources,
  groupCompanyRows,
  companySummary,
  companyPurpose,
} from "./RequestRows";

describe("formatCatalogBasis", () => {
  it("describes packaged policy without inventing provenance", () => {
    const row = {
      relationship: "third-party",
      catalogDefaultAction: "block",
      catalogRuleIds: ["collect-endpoint"],
      catalogConfidence: null,
      catalogBreakageRisk: "medium",
      catalogSource: null,
    } as ObservedRequestRow;

    expect(formatCatalogBasis(row)).toBe(
      "observed catalog evidence includes a packaged block rule, rules: collect-endpoint, medium breakage risk",
    );
  });
});

describe("mixed request presentation", () => {
  it("labels actions and sources as request counts instead of one host status", () => {
    const row = {
      actionCounts: { total: 9, blocked: 3, restricted: 1, allowed: 5 },
      sourceCounts: {
        "site-pause": 0,
        "site-allow": 2,
        "user-block": 0,
        "user-allow": 1,
        "settings-unavailable": 1,
        easyprivacy: 3,
        catalog: 1,
        default: 3,
      },
    } as ObservedRequestRow;

    expect(formatActionSummary(row)).toBe(
      "3 blocked · 1 restricted · 5 allowed",
    );
    expect(formatCompactActionSummary(row)).toBe(
      "3B · 1R · 5A",
    );
    expect(formatRuleSources(row)).toBe(
      "site allow: 2, user allow: 1, settings unavailable: 1, EasyPrivacy: 3, catalog: 1, default allow: 3",
    );
  });
});

describe("groupCompanyRows", () => {
  it("preserves a specific explanation and combines distinct uses across domains", () => {
    const ad = { category: "advertising", explanation: "Measures ad clicks." } as ObservedRequestRow;
    const analytics = { category: "analytics" } as ObservedRequestRow;
    expect(companyPurpose([ad])).toBe(ad.explanation);
    const combined = companyPurpose([ad, ad, analytics]);
    expect(combined.match(/show ads/g)).toHaveLength(1);
    expect(combined).toContain("measure visits");
  });

  it("counts attempts across hosts without labeling allowed requests as blocked", () => {
    const hosts = [
      { actionCounts: { blocked: 2, restricted: 1, allowed: 0, total: 3 } },
      { actionCounts: { blocked: 1, restricted: 0, allowed: 4, total: 5 } },
    ] as ObservedRequestRow[];
    expect(companySummary(hosts)).toBe("3 blocked · 1 restricted · 4 allowed");
  });

  it("groups multiple hosts under one company and keeps unmatched hosts separate", () => {
    const first = { entity: "LiveRamp", displayName: "rlcdn.com" } as ObservedRequestRow;
    const second = { entity: "LiveRamp", displayName: "liveramp.com" } as ObservedRequestRow;
    const unmatched = { entity: null, displayName: "unknown.example" } as ObservedRequestRow;

    const groups = groupCompanyRows([first, unmatched, second]);

    expect([...groups.companies]).toEqual([["LiveRamp", [first, second]]]);
    expect(groups.unmatched).toEqual([unmatched]);
  });
});
