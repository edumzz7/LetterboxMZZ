import { expect, it } from "vitest";
import { getLatestWatch, isSeasonFinished, reviewLabel } from "./seriesReviews";

const watch = (season: number, episode: number, day: number) => ({
  season,
  episode,
  watchedAt: `2026-12-0${day}T00:00:00Z`,
  isRetroactive: false,
});
const watched = [watch(1, 1, 5), watch(1, 2, 3), watch(2, 1, 7)];

it("labels series, season and episode reviews", () => {
  expect(reviewLabel({ title: "Dark" })).toBe("Dark");
  expect(reviewLabel({ title: "Dark", season: 1, episode: null })).toBe(
    "Dark · Temporada 1",
  );
  expect(reviewLabel({ title: "Dark", season: 1, episode: 3 })).toBe(
    "Dark · T1E3",
  );
});

it("counts the season deadline from its last watched episode", () => {
  expect(getLatestWatch(watched, 1, null)).toBe(watched[0]);
  expect(getLatestWatch(watched, 1, 2)).toBe(watched[1]);
  expect(getLatestWatch(watched, 1, 3)).toBeUndefined();
});

it("finishes a season only when every episode was watched", () => {
  const episodes = [{ episode_number: 1 }, { episode_number: 2 }];
  expect(isSeasonFinished(watched, 1, episodes)).toBe(true);
  expect(isSeasonFinished(watched, 2, episodes)).toBe(false);
  expect(isSeasonFinished(watched, 1, [])).toBe(false);
});
