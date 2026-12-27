import type { WatchedEpisode } from "../service/reviews";

/** "Dark", "Dark · Temporada 1" or "Dark · T1E3". */
export function reviewLabel({
  title,
  season,
  episode,
}: {
  title: string;
  season?: number | null;
  episode?: number | null;
}) {
  if (!season) return title;
  return `${title} · ${episode ? `T${season}E${episode}` : `Temporada ${season}`}`;
}

/** Latest watch of an episode, or of the whole season when episode is null. */
export function getLatestWatch(
  watched: WatchedEpisode[],
  season: number,
  episode: number | null,
) {
  return watched
    .filter(
      (entry) =>
        entry.season === season &&
        (episode === null || entry.episode === episode),
    )
    .sort((a, b) => Date.parse(b.watchedAt) - Date.parse(a.watchedAt))[0];
}

export function isSeasonFinished(
  watched: WatchedEpisode[],
  season: number,
  episodes: { episode_number: number }[],
) {
  return (
    episodes.length > 0 &&
    episodes.every((episode) =>
      getLatestWatch(watched, season, episode.episode_number),
    )
  );
}
