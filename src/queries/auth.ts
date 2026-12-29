import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AuthService } from "../service/auth";
import { showToast } from "../utils/toast";

export function useAccount(enabled: boolean) {
  return useQuery({
    queryKey: ["account"],
    queryFn: AuthService.getAccount,
    enabled,
    // Não sobra o e-mail de uma conta para a próxima a entrar.
    gcTime: 0,
  });
}

export function useChangeEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { email: string; currentPassword: string }) =>
      AuthService.changeEmail(input.email, input.currentPassword),
    onSuccess: () => {
      showToast("E-mail salvo.");
      void queryClient.invalidateQueries({ queryKey: ["account"] });
    },
  });
}
