import { afterEach, expect, it, vi } from "vitest";
import { createExposureStore, type Exposure } from "./exposure";

function fixture() {
  let stored: Exposure | undefined;
  const open = () => createExposureStore(async () => stored, async data => { stored = data; });
  return { open, saved: () => stored };
}
const page = "https://www.example.org/private?name=test";
const tracker = "https://doubleclick.net/test";
afterEach(() => { vi.useRealTimers(); });

it("recovers after a temporary read error without requiring erasure", async () => {
  const load = vi.fn().mockRejectedValueOnce(new Error("storage unavailable"))
    .mockResolvedValue({ started: Date.now(), salt: "test", sites: { Google: ["id"] } });
  const store = createExposureStore(load, vi.fn());
  await expect(store.command("read")).rejects.toThrow();
  expect((await store.command("read")).rows[0].count).toBe(1);
});

it("keeps saved counts readable after a missed write and resets the warning on erase", async () => {
  const save = vi.fn().mockResolvedValue(undefined);
  const store = createExposureStore(async () => undefined, save);
  await store.command("enable");
  await store.record("Google", page, tracker, false);
  save.mockRejectedValueOnce(new Error("write failed"));
  await expect(store.record("Google", "https://different.net", tracker, false)).rejects.toThrow();
  expect(await store.command("read")).toMatchObject({ incomplete: true, rows: [{ count: 1 }] });
  expect(await store.command("erase")).toMatchObject({ incomplete: false, rows: [] });
});

it("starts off and excludes private, unknown privacy and same-site traffic", async () => {
  const db = fixture();
  const store = db.open();
  await store.record("Google", page, tracker, false);
  expect(db.saved()).toBeUndefined();
  await store.command("enable");
  await store.record("Google", page, tracker, true);
  await store.record("Google", page, tracker, undefined);
  await store.record("Google", page, "https://cdn.example.org/a", false);
  expect((await store.command("read")).rows).toEqual([]);
});

it("deduplicates sites across restarts and uses separate fingerprints per company", async () => {
  const db = fixture();
  const store = db.open();
  await store.command("enable");
  await store.record("Google", page, tracker, false);
  const next = db.open();
  await next.record("Google", "https://blog.example.org/", tracker, false);
  await next.record("LiveRamp", page, "https://rlcdn.com", false);
  await next.record("Google", "https://other.net", tracker, false);
  expect((await next.command("read")).rows.map(r => r.count)).toEqual([2, 1]);
  expect(JSON.stringify(db.saved())).not.toMatch(/example|private|doubleclick|other\.net/);
  expect(db.saved()?.sites.Google[0]).not.toEqual(db.saved()?.sites.LiveRamp[0]);
});

it("rotates weekly, serializes erasure and removes all data when disabled", async () => {
  vi.useFakeTimers();
  const db = fixture();
  const store = db.open();
  await store.command("enable");
  const salt = db.saved()?.salt;
  await store.record("Google", page, tracker, false);
  vi.advanceTimersByTime(7 * 86400000);
  expect((await store.command("read")).rows).toEqual([]);
  expect(db.saved()?.salt).not.toBe(salt);
  await Promise.all([store.record("Google", page, tracker, false), store.command("erase")]);
  expect(db.saved()?.sites).toEqual({});
  await store.command("disable");
  expect(db.saved()).toBeUndefined();
});
