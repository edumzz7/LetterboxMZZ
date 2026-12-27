export interface WatchedEpisode {
  season: number | null;
  episode: number | null;
  watchedAt: string;
  isRetroactive: boolean;
}

export interface SaveSeriesReviewInput {
  providerExternalId: string;
  season: number;
  episode: number | null;
  rating: number;
  review: string;
}
