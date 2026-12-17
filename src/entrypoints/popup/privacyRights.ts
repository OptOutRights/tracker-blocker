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

// These companies have a public first-party guide or portal. Never fetch
// these pages in advance, as doing so would contact the observed company.
const guides = new Map<string, [string, string, string]>([
  ["Yahoo", [
    "https://legal.yahoo.com/us/en/yahoo/privacy/dashboard/index.html",
    "privacy guide", "Manage ad personalization in Yahoo’s US privacy dashboard.",
  ]],
  ["Contentsquare", [
    "https://contentsquare.com/privacy-center/",
    "privacy guide", "Find the data subject request process.",
  ]],
  ["hCaptcha", [
    "https://www.hcaptcha.com/privacy",
    "privacy policy", "Review hCaptcha’s privacy rights and contact options.",
  ]],
  ["Heap", [
    "https://www.heap.io/data-subject-request",
    "privacy guide", "Check how to request access or deletion for Heap data.",
  ]],
  ["Hotjar", [
    "https://contentsquare.com/privacy-center/",
    "privacy guide", "Use the Contentsquare privacy center for Hotjar inquiries.",
  ]],
  ["Infillion", [
    "https://infillion.com/mediamath-user-policy/",
    "privacy policy", "Review the MediaMath user policy and opt-out instructions.",
  ]],
  ["Integral Ad Science", [
    "https://integralads.com/ias-privacy-data-management/policies/privacy-policy/",
    "privacy policy", "Find privacy contacts and available opt-outs.",
  ]],
  ["LogRocket", [
    "https://logrocket.com/privacy",
    "privacy policy", "Check how to contact the site that recorded a session.",
  ]],
  ["Lucky Orange", [
    "https://www.luckyorange.com/legal/privacy-policy",
    "privacy policy", "Review privacy choices and contact information.",
  ]],
  ["Mixpanel", [
    "https://mixpanel.com/legal/privacy-policy/",
    "privacy policy", "Check whether to contact Mixpanel or the app using it.",
  ]],
  ["Oracle Moat", [
    "https://www.oracle.com/legal/privacy/rights/",
    "privacy guide", "Review Oracle’s request and opt-out options.",
  ]],
  ["Pendo", [
    "https://www.pendo.io/legal/privacy-policy/",
    "privacy policy", "Find instructions for personal data requests.",
  ]],
  ["Smaato", [
    "https://verve.com/product-privacy-policies/",
    "privacy policy", "Review Verve’s product policies for Smaato.",
  ]],
  ["Smartlook", [
    "https://help.smartlook.com/docs/privacy-statement-full",
    "privacy policy", "Review Cisco’s privacy request instructions.",
  ]],
  ["Twilio Segment", [
    "https://www.twilio.com/en-us/help/privacy",
    "privacy form", "Check whether to contact Twilio or the service using Segment.",
  ]],
  ["X", [
    "https://help.x.com/en/personalization-data-settings",
    "personalization guide", "Review how X uses your activity to personalize ads.",
  ]],
  ["Mouseflow", [
    "https://mouseflow.com/legal/visitor/opt-out/",
    "opt-out page", "See how to opt out of Mouseflow tracking.",
  ]],
  ["Inspectlet", [
    "https://www.inspectlet.com/optout",
    "opt-out page", "Review the steps to stop Inspectlet recording in this browser.",
  ]],
  ["Stripe", [
    "https://privacy.stripe.com/",
    "privacy portal", "See which privacy requests Stripe accepts.",
  ]],
  ["Sentry", [
    "https://sentry.io/contact/gdpr/",
    "data request page", "Check where to send a request about your data.",
  ]],
  ["Fullstory", [
    "https://www.fullstory.com/optout/",
    "opt-out page", "Review the browser opt-out for Fullstory recording.",
  ]],
  ["Snap", [
    "https://help.snapchat.com/hc/en-us/articles/12324650978964-How-do-I-delete-my-data-on-Snapchat",
    "deletion guide", "Learn how to delete data from your Snapchat account.",
  ]],
  ["PayPal", [
    "https://www.paypal.com/us/cshelp/article/how-can-i-access-my-personal-data-help366",
    "US help page", "Learn how to request a copy of your account data.",
  ]],
  ["Amplitude", [
    "https://www.amplitude.com/privacy",
    "privacy notice", "Check who handles requests for data collected by an app using Amplitude.",
  ]],
  ["Cloudflare", [
    "https://www.cloudflare.com/privacypolicy/",
    "privacy policy", "Check when to contact the website owner about your data.",
  ]],
  ["Revcontent", [
    "https://www.revcontent.com/policy/privacy-policy",
    "privacy policy", "Find the opt-out steps for targeted ads.",
  ]],
  ["MGID", [
    "https://www.mgid.com/services/privacy-policy",
    "privacy notice", "Find the advertising opt-out tool and instructions.",
  ]],
]);

export function privacyRights(entity: string) {
  const guide = guides.get(entity);
  if (guide) {
    const [url, destination, description] = guide;
    return { url, destination, instructions: `${description} Opens ${new URL(url).hostname} in a new tab.` };
  }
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
