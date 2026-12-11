import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  currentEntryKey,
  ensureEntryKey,
  isRestoring,
  loadEntryValue,
  saveEntryValue,
  startScrollRestore,
} from "./scrollRestoration";

let y = 0;
let pageMax = 0;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
  y = 0;
  pageMax = 0;
  Object.defineProperty(window, "scrollY", {
    configurable: true,
    get: () => y,
  });
  window.scrollTo = vi.fn((_x: unknown, top: unknown) => {
    y = Math.min(Number(top), pageMax);
  }) as never;
  window.history.replaceState(null, "");
  sessionStorage.clear();
});
afterEach(() => vi.useRealTimers());

it("gives a fresh entry a key and keeps it on a revisit", () => {
  expect(currentEntryKey()).toBeUndefined();
  const key = ensureEntryKey();
  expect(ensureEntryKey()).toBe(key);
  expect(currentEntryKey()).toBe(key);
});

it("remembers values per entry, so a new entry starts empty", () => {
  ensureEntryKey();
  saveEntryValue("scroll", 420);
  expect(loadEntryValue<number>("scroll")).toBe(420);

  window.history.pushState(null, ""); // a PUSH: new entry, no key yet
  expect(loadEntryValue("scroll")).toBeUndefined();
  saveEntryValue("scroll", 7); // ignored until the entry has a key
  expect(loadEntryValue("scroll")).toBeUndefined();
});

it("keeps trying until the content is tall enough, then stops", () => {
  pageMax = 100;
  startScrollRestore(500);
  vi.advanceTimersByTime(100);
  expect(y).toBe(100);
  expect(isRestoring()).toBe(true);

  pageMax = 1000;
  vi.advanceTimersByTime(100);
  expect(y).toBe(500);
  vi.advanceTimersByTime(400);
  expect(isRestoring()).toBe(false);
});

it("stops as soon as the user scrolls", () => {
  pageMax = 0;
  startScrollRestore(500);
  window.dispatchEvent(new Event("wheel"));
  expect(isRestoring()).toBe(false);
  pageMax = 1000;
  vi.advanceTimersByTime(100);
  expect(y).toBe(0);
});
