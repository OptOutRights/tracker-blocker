// Verified against the public directory and Rights Center on 2026-12-17.
// Match catalog entities exactly. Never build URLs from observed requests.
const brokers = new Set([
  "Adform", "Comscore", "Criteo", "Index Exchange", "LiveRamp", "Magnite",
  "Media.net", "NextRoll", "OpenX", "PubMatic", "Quantcast", "Sovrn",
  "Tapad", "The Trade Desk",
  "Adobe", "Nexxen", "Outbrain", "Permutive", "Sharethrough", "Taboola", "Yieldmo",
]);

const companies = new Map([
  ["Amazon", "Amazon / AWS"],
  ["Google", "Google / Alphabet"],
  ["LinkedIn", "Microsoft / LinkedIn"],
  ["Meta", "Meta"],
  ["Microsoft", "Microsoft / LinkedIn"],
  ["Microsoft Advertising", "Microsoft / LinkedIn"],
  ["TikTok", "TikTok"],
]);

export function privacyRights(entity: string) {
  if (brokers.has(entity)) {
    return {
      url: "https://optoutrights.org/broker-directory",
      destination: "Broker Directory",
      instructions: `Search for “${entity === "Adobe" ? "Adobe (Marketing Cloud)" : entity}” to find opt-out or removal instructions.`,
    };
  }
  const name = companies.get(entity);
  if (!name) return null;
  return {
    url: "https://optoutrights.org/rights-center",
    destination: "Rights Center",
    instructions: `Select “${name}” to see available privacy requests and templates.`,
  };
}
