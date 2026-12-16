import { useEffect, useState } from "preact/hooks";
import { browser } from "wxt/browser";
import type { Command, Report } from "../../storage/exposure";
import { privacyRights } from "../popup/privacyRights";

export function ExposureDashboard() {
  const [report, setReport] = useState<Report | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [pending, setPending] = useState<"erase" | "disable" | null>(null);
  const [filter, setFilter] = useState("");
  const [showAll, setShowAll] = useState(false);
  async function run(action: Command) {
    setBusy(true);
    try {
      const result = await browser.runtime.sendMessage({ type: "trackerblocker.exposure", action });
      if (!result) throw new Error();
      setReport(result);
      setPending(null);
      if (action !== "read") {
        setFilter("");
        setShowAll(false);
      }
      setError(false);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => { void run("read"); }, []);
  const rows = report?.rows ?? [];
  const started = report?.started;
  const active = started != null;
  const visible = rows.length > 5
    ? rows.filter(row => row.company.toLowerCase().includes(filter.trim().toLowerCase()))
    : rows;
  const button = "rounded-lg border border-zinc-300 bg-white px-3 py-2 font-medium hover:bg-zinc-50 disabled:opacity-50";
  const primary = "rounded-lg bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-50";
  return (
    <section aria-labelledby="exposure-title" class="mb-6 overflow-hidden rounded-2xl border border-zinc-200 bg-white text-sm">
      <header class="bg-linear-to-br from-blue-50 to-white p-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 id="exposure-title" class="text-xl font-semibold tracking-tight">Who follows me?</h2>
          <span class="flex items-center gap-1.5 rounded-full border border-blue-100 bg-white px-2.5 py-1 text-xs font-medium text-blue-900">
            <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <rect x="4" y="8" width="12" height="9" rx="2" /><path d="M7 8V6a3 3 0 0 1 6 0v2M10 11v3" />
            </svg>
            On this device
          </span>
        </div>
        {active && !error ? (
          <div aria-live="polite" class="mt-4">
            <p class="text-zinc-700">
              Blocked requests to <strong class="font-semibold text-blue-800">{rows.length} {rows.length === 1 ? "company" : "companies"}</strong> since{" "}
              {new Date(started).toLocaleDateString(undefined, { month: "short", day: "numeric" })}.
            </p>
            <p class="mt-1 text-zinc-600">Each site counts once per company. Private windows are excluded.</p>
          </div>
        ) : !error && report && (
          <p class="mt-3 text-zinc-700">See which companies appear across the sites you visit. Count blocked requests by site, excluding private windows.</p>
        )}
      </header>
      <div class="px-5 pb-5">
        {error && <p role="alert">Counts may be incomplete. Refresh to try again.</p>}
        {!report && !error && <p role="status">Loading counts…</p>}
        {active && !error && (
          <>
            {rows.length > 5 && (
              <input type="search" aria-label="Find a company" placeholder="Find a company" value={filter}
                onInput={event => setFilter(event.currentTarget.value)}
                class="mb-3 w-full rounded-lg border border-zinc-300 px-3 py-2" />
            )}
            {visible.length ? (
              <>
                <div class="flex justify-between border-b border-zinc-200 pb-2 text-xs font-medium uppercase tracking-wider text-zinc-600">
                  <span>Company</span><span>Sites</span>
                </div>
                <ol>
                  {visible.slice(0, showAll ? visible.length : 5).map(({ company, count, capped }) => {
                    const rights = privacyRights(company);
                    return (
                      <li key={company} class="flex gap-3 border-b border-zinc-100 py-3">
                        <span aria-hidden="true" class="grid size-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-base font-semibold text-blue-800">{company[0]}</span>
                        <div class="min-w-0 flex-1">
                          <div class="flex items-baseline justify-between gap-2 font-semibold">
                            <span class="wrap-anywhere">{company}</span>
                            <span class="tabular-nums">{count}{capped && "+"}<span class="sr-only"> {count === 1 ? "site" : "sites"}</span></span>
                          </div>
                          <div class="my-1.5 h-1.5 rounded-full bg-zinc-100" aria-hidden="true">
                            <div class="h-full rounded-full bg-blue-600" style={{ width: count / rows[0].count * 100 + "%" }} />
                          </div>
                          {rights && (
                            <details class="wrap-anywhere text-zinc-700">
                              <summary class="cursor-pointer text-blue-800">Privacy options<span class="sr-only"> for {company}</span></summary>
                              <p class="my-2">{rights.instructions}</p>
                              <a class="text-blue-800 underline underline-offset-2" href={rights.url} target="_blank" rel="noopener noreferrer">Open the {rights.destination} ↗</a>
                            </details>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
                {visible.length > 5 && (
                  <button class="mt-3 font-medium text-blue-800 hover:underline"
                    aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
                    {showAll ? "Show fewer companies" : `Show all ${visible.length} companies`}
                  </button>
                )}
              </>
            ) : <p role="status" class="rounded-lg bg-zinc-50 p-4">{rows.length ? "No companies match your search." : "Companies will appear here after their first blocked request."}</p>}
          </>
        )}
        <details class="my-4 text-zinc-600" open={!active}>
          <summary class="cursor-pointer font-medium text-zinc-800">How counting works</summary>
          <p class="mt-2">Counting is optional. This device stores a fingerprint of each site per company, without URLs or page titles. Counts reset on first use after seven days and stop at 500 sites per company.</p>
        </details>
        {pending ? (
          <div class="rounded-xl bg-red-50 p-3">
            <p role="alert" class="mb-3 text-red-900">{pending === "disable" ? "Turn off counting and erase all counts?" : "Erase all counts and start a new week?"} This can’t be undone.</p>
            <div class="flex flex-wrap gap-2">
              <button class={button} disabled={busy} onClick={() => setPending(null)}>Cancel</button>
              <button class="rounded-lg bg-red-700 px-3 py-2 font-medium text-white" disabled={busy} onClick={() => run(pending)}>Confirm erase</button>
            </div>
          </div>
        ) : (
          <div class="flex flex-wrap items-center gap-2">
            {report && !active && !error ? (
              <button class={primary} disabled={busy} onClick={() => run("enable")}>Start counting</button>
            ) : (report || error) && (
              <>
                <button class={primary} disabled={busy} onClick={() => run("read")}>Refresh counts</button>
                {active && <button class={button} disabled={busy} onClick={() => setPending("erase")}>Erase counts</button>}
                <button class="px-2 py-2 font-medium text-red-800 hover:underline" disabled={busy} onClick={() => setPending("disable")}>Turn off and erase</button>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
