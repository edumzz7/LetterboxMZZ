import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { navigate } from "wouter/use-browser-location";
import { useScrollRestoration } from "./useScrollRestoration";

let y = 0;

beforeEach(() => {
  window.dispatchEvent(new Event("wheel")); // ends a restore loop left by the previous test
  y = 0;
  Object.defineProperty(window, "scrollY", {
    configurable: true,
    get: () => y,
  });
  window.scrollTo = vi.fn((_x: unknown, top: unknown) => {
    y = Number(top);
  }) as never;
  window.history.replaceState(null, "", "/lista");
  sessionStorage.clear();
});

it("starts at the top on a new navigation and returns to the saved spot on Back", async () => {
  renderHook(() => useScrollRestoration());

  y = 640; // user scrolled the list
  window.dispatchEvent(new Event("scroll"));
  expect(sessionStorage.length).toBe(1);

  act(() => navigate("/filme/1")); // PUSH
  await vi.waitFor(() => expect(window.scrollTo).toHaveBeenCalledWith(0, 0));
  expect(y).toBe(0);

  act(() => window.history.back()); // POP
  await vi.waitFor(() => expect(y).toBe(640));
  expect(window.location.pathname).toBe("/lista");
});

it("keeps the scroll when only the sub-tab of the same profile section changes", async () => {
  window.history.replaceState(null, "", "/ana/filmes");
  renderHook(() => useScrollRestoration());
  y = 300;

  act(() => navigate("/ana/filmes/watchlist"));
  await vi.waitFor(() =>
    expect(window.location.pathname).toBe("/ana/filmes/watchlist"),
  );
  act(() => navigate("/ana/series"));
  await vi.waitFor(() => expect(window.scrollTo).toHaveBeenCalledWith(0, 0));
  expect(vi.mocked(window.scrollTo)).toHaveBeenCalledTimes(1);
});

it("saves the scroll at scroll time, so a fast navigation cannot overwrite it", () => {
  renderHook(() => useScrollRestoration());

  y = 500;
  window.dispatchEvent(new Event("scroll"));
  y = 0; // the new page is at the top
  act(() => navigate("/filme/1"));

  act(() => window.history.back());
  const saved = Object.values({ ...sessionStorage }).map(Number);
  expect(saved).toContain(500);
});
