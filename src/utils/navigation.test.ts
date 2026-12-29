import { expect, it } from "vitest";
import {
  findByUsername,
  isSameProfileSection,
  parseProfilePath,
  profileTabPath,
  oscarPicksPath,
} from "./navigation";

const route = (
  tab: string,
  filter = "watched",
  username: string | null = "ana",
) => ({ username, tab, filter });

it.each([
  ["/ana", route("home")],
  ["/ana/", route("home")],
  ["/ana/filmes", route("movies")],
  ["/ana/filmes/watchlist", route("movies", "watchlist")],
  ["/ana/series", route("series")],
  ["/ana/series/assistindo", route("series", "watching")],
  ["/ana/series/watchlist", route("series", "watchlist")],
  ["/ana/oscar", route("oscars")],
  ["/ana/perfil", route("dashboard")],
  ["/feed", route("reviews", "watched", null)],
  [
    "/ana/watchlist",
    {
      ...route("movies", "watchlist"),
      redirect: "/ana/filmes/watchlist",
    },
  ],
])("maps %s to its tab and sub-tab", (path, expected) => {
  expect(parseProfilePath(path)).toEqual(expected);
});

it.each([
  "/",
  "/movies/page/2",
  "/series/page/2",
  "/filme/123",
  "/conta/resetar-senha",
  "/ana/filmes/assistindo",
  "/ana/series/vistas",
  "/ana/oscar/watchlist",
  "/ana/constructor",
  "/feed/x",
])("does not treat %s as a profile tab", (path) => {
  expect(parseProfilePath(path)).toBeNull();
});

it("keeps top-level pages as a bare username, as before", () => {
  expect(parseProfilePath("/series")?.tab).toBe("home");
  expect(parseProfilePath("/conquistas")?.username).toBe("conquistas");
});

it("builds the URL that parses back to the same tab and sub-tab", () => {
  const cases = [
    ["home", "watched"],
    ["movies", "watched"],
    ["movies", "watchlist"],
    ["series", "watched"],
    ["series", "watching"],
    ["series", "watchlist"],
    ["oscars", "watched"],
    ["dashboard", "watched"],
  ] as const;
  for (const [tab, filter] of cases) {
    expect(parseProfilePath(profileTabPath("ana", tab, filter))).toMatchObject({
      tab,
      filter,
    });
  }
  expect(profileTabPath("ana", "reviews")).toBe("/feed");
});

it("reads the Oscar picks sub-tab", () => {
  expect(parseProfilePath(oscarPicksPath("ana"))).toMatchObject({
    username: "ana",
    tab: "oscars",
    picks: true,
  });
  expect(parseProfilePath("/ana/oscar")?.picks).toBeUndefined();
  expect(parseProfilePath("/ana/oscar/outra")).toBeNull();
});

it("tells a sub-tab switch from a change of section", () => {
  expect(isSameProfileSection("/ana/filmes", "/ana/filmes/watchlist")).toBe(
    true,
  );
  expect(isSameProfileSection("/ana/series/assistindo", "/ana/series")).toBe(
    true,
  );
  expect(isSameProfileSection("/ana/filmes", "/ana/series")).toBe(false);
  expect(isSameProfileSection("/ana/filmes", "/bia/filmes")).toBe(false);
  expect(isSameProfileSection("/movies/page/2", "/movies/page/3")).toBe(false);
});

it("finds a profile in any letter case, preferring the exact one", () => {
  const users = [{ username: "DougMinuzzo" }, { username: "dougminuzzo" }];
  expect(findByUsername(users, "dougminuzzo")).toBe(users[1]);
  expect(findByUsername(users, "DOUGMINUZZO")).toBe(users[0]);
  expect(findByUsername([users[0]], "dougminuzzo")).toBe(users[0]);
  expect(findByUsername(users, "ana")).toBeUndefined();
});
