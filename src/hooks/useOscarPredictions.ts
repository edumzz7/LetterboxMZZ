import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getOscarPredictionsForUser,
  saveOscarPrediction,
} from "../service/appData";
import { OscarService } from "../service/oscar";

export function useOscarPredictions(userId: string | null) {
  const queryClient = useQueryClient();

  const predictionsQuery = useQuery({
    queryKey: ["oscar-predictions", userId],
    queryFn: () => getOscarPredictionsForUser(userId as string),
    enabled: Boolean(userId),
  });

  const savePredictionMutation = useMutation({
    // `tmdbId: null` desmarca a categoria.
    mutationFn: async (
      pick: { category: string } & (
        { tmdbId: string; title: string; posterPath: string } | { tmdbId: null }
      ),
    ) => {
      if (pick.tmdbId === null) {
        await OscarService.removePrediction(pick.category);
        return;
      }
      await saveOscarPrediction(
        userId as string,
        pick.category,
        pick.tmdbId,
        pick.title,
        pick.posterPath,
      );
    },
    onSuccess: () => {
      // A contagem de votos vem junto da lista de cotados.
      void queryClient.invalidateQueries({ queryKey: ["oscar-nominees"] });
      // Retornar mantém a mutação pendente até o palpite novo chegar.
      return queryClient.invalidateQueries({
        queryKey: ["oscar-predictions", userId],
      });
    },
  });

  return {
    predictionsQuery,
    savePredictionMutation,
  };
}
