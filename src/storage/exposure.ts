import { classifyRequestSiteRelationship } from "../shared/domains";

export const exposureKey = "trackerblocker:exposure-v1";
const week = 7 * 86400000;
const limit = 500;
export type Command = "read" | "enable" | "erase" | "disable";
export type Report = {
  incomplete: boolean;
  started: number | null;
  rows: { company: string; count: number; capped: boolean }[];
};
export type Exposure = { started: number; salt: string; sites: Record<string, string[]> };

export function createExposureStore(
  load: () => Promise<Exposure | undefined>,
  save: (value: Exposure | undefined) => Promise<void>,
) {
  let state: Exposure | undefined;
  let loaded = false;
  let tail = Promise.resolve();
  let incomplete = false;
  // Serialize updates with erasure so an older write cannot restore cleared data.
  function queue<T>(task: () => Promise<T>, recording = false) {
    const result = tail.then(async () => {
      if (!loaded) {
        state = await load();
        loaded = true;
      }
      return task();
    });
    tail = result.then(() => {}, () => {
      if (recording) incomplete = true;
    });
    return result;
  }
  async function replace(next?: Exposure) {
    await save(next);
    if (next?.salt !== state?.salt || !next) incomplete = false;
    state = next;
  }
  function fresh(): Exposure {
    return { started: Date.now(), salt: crypto.randomUUID(), sites: {} };
  }
  async function expire() {
    if (state && Date.now() - state.started >= week) await replace(fresh());
  }
  return {
    command(action: Command): Promise<Report> {
      return queue(async () => {
        if (action === "disable") await replace();
        else if ((action === "erase" && state) || (action === "enable" && !state)) await replace(fresh());
        else await expire();
        return {
          incomplete: Boolean(state && incomplete),
          started: state?.started ?? null,
          rows: Object.entries(state?.sites ?? {}).map(([company, ids]) => ({
            company, count: ids.length, capped: ids.length >= limit,
          })).sort((a, b) => b.count - a.count || a.company.localeCompare(b.company)),
        };
      });
    },
    record(company: string, pageUrl: string | null, requestUrl: string, incognito: unknown) {
      if (incognito !== false || (loaded && !state)) return;
      const site = classifyRequestSiteRelationship({ pageUrl, requestUrl });
      if (site.status !== "third-party") return;
      return queue(async () => {
        await expire();
        if (!state) return;
        const ids = state.sites[company] ?? [];
        if (ids.length >= limit) return;
        const input = new TextEncoder().encode(JSON.stringify([state.salt, company, site.pageSite]));
        const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", input));
        const id = Array.from(digest.slice(0, 16), b => b.toString(16).padStart(2, "0")).join("");
        if (!ids.includes(id)) {
          await replace({ ...state, sites: { ...state.sites, [company]: [...ids, id] } });
        }
      }, true);
    },
  };
}
