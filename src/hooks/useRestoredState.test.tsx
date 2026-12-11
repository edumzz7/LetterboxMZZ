import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import { ensureEntryKey } from "../utils/scrollRestoration";
import { useRestoredState } from "./useRestoredState";

beforeEach(() => {
  window.history.replaceState(null, "");
  sessionStorage.clear();
});

it("restores the value on a revisited entry but starts fresh on a new one", () => {
  ensureEntryKey();
  const first = renderHook(() => useRestoredState("expanded", false));
  act(() => first.result.current[1](true));
  first.unmount();

  const back = renderHook(() => useRestoredState("expanded", false));
  expect(back.result.current[0]).toBe(true);
  back.unmount();

  window.history.pushState(null, ""); // a PUSH to the same page: new entry
  const fresh = renderHook(() => useRestoredState("expanded", false));
  expect(fresh.result.current[0]).toBe(false);
});
