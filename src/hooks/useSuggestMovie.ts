import { useMutation, useQueryClient } from "@tanstack/react-query";
import { suggestMovieToUser } from "../service/appData";
import type { PersonalMovie } from "../types";
import { showToast } from "../utils/toast";

export function useSuggestMovie() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      fromUserId,
      toUserId,
      movie,
      mediaType,
    }: {
      fromUserId: string;
      toUserId: string;
      movie: Omit<PersonalMovie, "id" | "user_id" | "created_at">;
      mediaType: "movie" | "tv";
    }) => suggestMovieToUser(fromUserId, toUserId, movie, mediaType),
    onSuccess: (scored, variables) => {
      if (!scored) {
        showToast(
          "Indicação enviada, mas sem os 5 MCoins: você já atingiu o limite de 5 por dia.",
        );
      }
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      if (variables.toUserId === variables.fromUserId) {
        void queryClient.invalidateQueries({
          queryKey: ["notifications", variables.fromUserId],
        });
      }
    },
  });
}
