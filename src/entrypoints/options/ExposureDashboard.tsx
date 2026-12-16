import { useEffect, useState } from "preact/hooks";
import { browser } from "wxt/browser";
import type { Command, Report } from "../../storage/exposure";
import { privacyRights } from "../popup/privacyRights";

export function ExposureDashboard() {
  const [report, setReport] = useState<Report | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function run(action: Command) {
    setBusy(true);
    try {
      const result = await browser.runtime.sendMessage({ type: "trackerblocker.exposure", action });
      if (!result) throw new Error();
      setReport(result);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => { void run("read"); }, []);
  const button = "rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-blue-800 hover:bg-blue-50 disabled:opacity-50";
  return (
    <section aria-labelledby="exposure-title" class="mb-6 rounded-xl border border-zinc-200 p-4">
      <h2 id="exposure-title" class="text-lg font-semibold">Who follows me?</h2>
      <p class="mt-1 text-sm text-zinc-700">
        Count the sites where Tracker Blocker blocked a request to each company.
        Repeat visits count once. Private windows are excluded.
      </p>
      <p class="my-3 text-sm text-zinc-600">
        Off by default. Site fingerprints stay on this device without URLs or page titles.
        Counts reset on first use after seven days. Each company counts up to 500 sites.
      </p>
      {error && <p role="alert">Counts may be incomplete. Try refreshing or turn off counting to erase the data.</p>}
      {report?.started != null && !error && (
        <div aria-live="polite">
          <h3 class="text-sm font-medium">Since {new Date(report.started).toLocaleDateString()}</h3>
          {!report.rows.length && <p class="py-3 text-sm">No matching requests blocked yet.</p>}
          <ol class="my-3 divide-y divide-zinc-200">
            {report.rows.map(({ company, count, capped }) => {
              const rights = privacyRights(company);
              return <li key={company} class="py-3">
                <div class="flex flex-wrap justify-between gap-2 text-sm font-medium">
                  <span>{company}</span><span>{count}{capped && "+"} {count === 1 ? "site" : "sites"}</span>
                </div>
                <div class="mt-2 h-1.5 rounded-full bg-zinc-100" aria-hidden="true">
                  <div class="h-full rounded-full bg-blue-600" style={{ width: count / report.rows[0].count * 100 + "%" }} />
                </div>
                {rights && <details class="mt-2 text-sm">
                  <summary class="cursor-pointer text-blue-800">Privacy options for {company}</summary>
                  <p>{rights.instructions}</p>
                  <a class="text-blue-800 underline" href={rights.url} target="_blank" rel="noopener noreferrer">Open the {rights.destination} ↗</a>
                </details>}
              </li>;
            })}
          </ol>
        </div>
      )}
      <div class="flex flex-wrap gap-2">
        {report?.started === null && !error ?
          <button class={button} disabled={busy} onClick={() => run("enable")}>Start counting</button> :
          <>
            <button class={button} disabled={busy} onClick={() => run("read")}>Refresh counts</button>
            {report?.started != null && <button class={button} disabled={busy} onClick={() => run("erase")}>Erase counts</button>}
            <button class={button} disabled={busy} onClick={() => run("disable")}>Turn off and erase</button>
          </>}
      </div>
    </section>
  );
}
