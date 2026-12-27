import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ReviewsService } from "../service/reviews";

export function useWatchedEpisodes(
  providerExternalId: string,
  userId: string | null,
) {
  return useQuery({
    queryKey: ["watched-episodes", providerExternalId, userId],
    queryFn: () => ReviewsService.listWatchedEpisodes(providerExternalId),
    enabled: Boolean(userId),
  });
}

export function useSaveSeriesReviewMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ReviewsService.saveSeriesReview,
    onSuccess: (_data, { providerExternalId }) =>
      Promise.all(
        [
          ["cinerats-series-stats", providerExternalId],
          ["reviews"],
          ["public-latest-reviews"],
          ["user-activity"],
          ["users"],
        ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      ),
  });
}
