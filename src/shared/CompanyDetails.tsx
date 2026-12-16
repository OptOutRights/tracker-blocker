import { companyInfo } from "./companyIntelligence";
import type { ObservedRequestRow } from "./requestObservation";
import { privacyRights } from "../entrypoints/popup/privacyRights";

export function CompanyDetails({ company, categories, catalogView = false }: {
  catalogView?: boolean;
  company: string;
  categories: ObservedRequestRow["category"][];
}) {
  const info = companyInfo(company, categories);
  const rights = privacyRights(company);
  return (
    <div class="tb-company-info">
      <p>{catalogView && "Catalog: "}{info.activity}{info.registration && " · Data broker"}</p>
      <details>
        <summary>About {company}</summary>
        <p>{info.affiliation ?? "Parent company not verified."}</p>
        <p>{info.registration
          ? `California data broker registry · 2026 entry ${info.registration}`
          : rights?.destination === "Broker Directory"
            ? "Listed in the Opt Out Rights Broker Directory. Registration unverified."
            : "Data broker status unverified."}</p>
        <strong>{info.exposure}</strong>
        {info.risks.map(risk => <p key={risk}>{risk}</p>)}
        <p>These are possible uses, not proof that data was collected.</p>
      </details>
      {rights && (
        <details>
          <summary>Privacy options<span class="sr-only"> for {company}</span></summary>
          <p>{rights.instructions}</p>
          <a href={rights.url} target="_blank" rel="noopener noreferrer">Open the {rights.destination} ↗</a>
        </details>
      )}
    </div>
  );
}
