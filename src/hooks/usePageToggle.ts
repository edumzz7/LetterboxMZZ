import type { MouseEvent } from "react";
import { useLocation } from "wouter";

/** Página aberta por um botão: tocar de novo (ou em Voltar) retorna à anterior. */
export function usePageToggle(path: string) {
  const [location, navigate] = useLocation();
  const active = location === path;
  const close = () => {
    // Aberta por endereço direto, não há tela anterior no site.
    if (window.history.state?.fromToggle) window.history.back();
    else navigate("/");
  };

  return {
    active,
    close,
    linkProps: {
      href: path,
      state: { fromToggle: true },
      onClick: (event: MouseEvent) => {
        if (!active) return;
        event.preventDefault();
        close();
      },
    },
  };
}
