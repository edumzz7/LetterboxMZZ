import { useQuery } from "@tanstack/react-query";
import { OscarService } from "../service/oscar";

export function useOscarNominees() {
  return useQuery({
    queryKey: ["oscar-nominees"],
    queryFn: OscarService.getNominees,
    staleTime: 5 * 60_000,
  });
}
