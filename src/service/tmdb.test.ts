import { expect, it, vi } from "vitest";
import { exactTitleFirst, getTvDetails } from "./tmdb";

it("puts full title matches first and keeps the TMDB order otherwise", () => {
  const oakIsland = { name: "A Maldição de Oak Island" };
  const curse2023 = { name: "The Curse" };
  const pirates = { title: "Piratas do Caribe" };
  const curse2022 = { name: "The Curse" };
  expect(
    exactTitleFirst([oakIsland, curse2023, pirates, curse2022], "the curse "),
  ).toEqual([curse2023, curse2022, oakIsland, pirates]);
});

it("matches the original title and ignores accents and punctuation", () => {
  const other = { title: "Outro", original_title: "Other" };
  const final = {
    title: "A Esperança - O Final",
    original_title: "Mockingjay - Part 2",
  };
  for (const query of ["mockingjay part 2", "a esperanca: o final"]) {
    expect(exactTitleFirst([other, final], query)[0]).toBe(final);
  }
  expect(exactTitleFirst([other, final], "!!")[0]).toBe(other);
});

it("ignores an announced season that has no episodes yet", async () => {
  vi.stubGlobal("fetch", async () => ({
    ok: true,
    json: async () => ({
      id: 224505,
      seasons: [
        { season_number: 1, episode_count: 10 },
        { season_number: 2, episode_count: 8 },
        { season_number: 3, episode_count: 0 },
      ],
    }),
  }));

  const details = await getTvDetails(224505);

  expect(details?.seasons.at(-1)).toEqual({
    season_number: 2,
    episode_count: 8,
  });
  vi.unstubAllGlobals();
});
