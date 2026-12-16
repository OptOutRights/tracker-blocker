import type { ObservedRequestRow } from "./requestObservation";

// Evidence and review criteria are in docs/company-intelligence.md.
const registrations = new Map<string, number>([
  ["Sovrn", 1038], ["Magnite", 1066], ["LiveRamp", 1089], ["NextRoll", 1113],
  ["Media.net", 1288], ["Nexxen", 1295], ["Index Exchange", 1310], ["Outbrain", 1319],
  ["Tapad", 1340], ["PubMatic", 1350], ["Taboola", 1354], ["OpenX", 1374],
  ["Comscore", 1376], ["Criteo", 1416], ["Infillion", 1431], ["Sharethrough", 1438],
  ["Revcontent", 1506], ["Yieldmo", 1632],
]);

const affiliations = new Map([
  ["LiveRamp", "Registered business: LiveRamp Holdings, Inc."],
  ["Infillion", "Registered business: PaeDae, Inc."],
  ["Yahoo", "Domain operator: Yahoo Inc."],
  ["Media.net", "Registered business: Media.net Advertising FZ, LLC"],
  ["OpenX", "Registered business: OpenX Technologies, Inc."],
  ["Google", "Parent company: Alphabet"],
  ["LinkedIn", "Parent company: Microsoft"],
  ["Microsoft Advertising", "Operated by Microsoft"],
  ["Hotjar", "Part of Contentsquare"],
  ["Heap", "Part of Contentsquare"],
  ["Smartlook", "Acquired by Cisco"],
  ["Twilio Segment", "Part of Twilio"],
  ["Oracle Moat", "Acquired by Oracle"],
  ["Tapad", "Acquired by Experian"],
  ["Smaato", "Part of Verve"],
  ["Sharethrough", "Now part of Equativ"],
  ["Outbrain", "Now known as Teads"],
  ["Integral Ad Science", "Acquired by Novacap"],
  ["hCaptcha", "Operated by Intuition Machines"],
  ["Sentry", "Operated by Functional Software, Inc."],
  ["X", "X Corp. is a SpaceX subsidiary"],
  ["TikTok", "ByteDance group. US operations have separate ownership."],
]);

type Category = ObservedRequestRow["category"];
const uses: Record<Category, [string, string]> = {
  advertising: ["Advertising", "Ad identifiers may link activity across sites."],
  analytics: ["Analytics", "Visits and clicks may reveal which pages you use."],
  social: ["Social features", "A social platform may associate a visit with your account."],
  "session-replay": ["Session replay", "Recordings may capture clicks, scrolling and form interactions."],
  observability: ["Error reporting", "Diagnostic reports may include device or page details."],
  security: ["Security", "Fraud checks may use browser or device signals."],
  payment: ["Payments", "Payment checks may use transaction and device details."],
  cdn: ["Content delivery", "Loading files can reveal your IP address to the provider."],
  unknown: ["Unknown use", "There is not enough information to assess this request."],
};

export function companyInfo(company: string, categories: Category[]) {
  const registration = registrations.get(company);
  const distinct = [...new Set(categories)];
  const identity = company === "LiveRamp" || company === "Tapad";
  const crossSite = company === "The Trade Desk";
  return {
    affiliation: affiliations.get(company),
    registration,
    exposure: distinct.some(category => ["advertising", "session-replay", "social"].includes(category))
      ? "Higher potential exposure" : "Context-dependent exposure",
    activity: identity ? "Identity matching" : crossSite ? "Cross-site advertising" :
      distinct.map(category => uses[category][0]).join(" · "),
    risks: identity || crossSite
      ? ["Identifiers may connect browsing activity across sites or devices."]
      : distinct.map(category => uses[category][1]),
  };
}
