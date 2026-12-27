import apiClient from "../api";
import type { SaveSeriesReviewInput, WatchedEpisode } from "./types";

export class ReviewsService {
  static async listWatchedEpisodes(providerExternalId: string) {
    const { data } = await apiClient.get<WatchedEpisode[]>(
      `/watch-entries/series/${providerExternalId}`,
    );
    return data;
  }

  static async saveSeriesReview({
    episode,
    review,
    ...input
  }: SaveSeriesReviewInput) {
    await apiClient.post("/reviews", {
      ...input,
      type: "series",
      ...(episode !== null && { episode }),
      ...(review.trim() && { review }),
    });
  }
}
