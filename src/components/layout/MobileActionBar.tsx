import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "wouter";
import clsx from "clsx";
import { Plus } from "lucide-react";

interface MobileActionBarProps {
  left: ReactNode;
  right: ReactNode;
  /** Contador mostrado no "+" enquanto a barra está fechada. */
  badge: number;
  onToggle: () => void;
}

const sideClass =
  "relative flex flex-1 items-center justify-around transition-[opacity,translate,visibility] duration-300 ease-out motion-reduce:transition-none";
const OPEN_MODAL = '[role="dialog"][data-state="open"]';
const openClass = "pointer-events-auto visible translate-x-0 opacity-100";
const closedClass = "invisible opacity-0";

/** O estado fica aqui para abrir a barra sem redesenhar o app inteiro. */
export default function MobileActionBar({
  left,
  right,
  badge,
  onToggle,
}: MobileActionBarProps) {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();

  // Recolhe ao navegar, menos nas páginas que o próprio botão fecha.
  const [lastLocation, setLastLocation] = useState(location);
  if (lastLocation !== location) {
    setLastLocation(location);
    if (location !== "/atividades" && location !== "/cinematch") setOpen(false);
  }

  // Um modal aberto recolhe a barra, para ela não cobrir botões.
  useEffect(() => {
    // Os modais são montados direto no body; o menu lateral não tem data-state.
    const observer = new MutationObserver(() => {
      if (document.querySelector(OPEN_MODAL)) setOpen(false);
    });
    observer.observe(document.body, { childList: true });
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      aria-label="Ações rápidas"
      className="action-bar pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-70 mx-auto flex w-[min(21rem,calc(100%-2rem))] items-center justify-center py-1"
    >
      {/* Só o fundo muda de largura; os botões não mudam de lugar. */}
      <span
        aria-hidden
        className={clsx(
          "bg-brand-panel/95 absolute inset-y-0 left-1/2 -translate-x-1/2 rounded-full border shadow-[0_12px_36px_rgb(var(--brand-shade)/0.45)] transition-[width,opacity] duration-300 ease-out motion-reduce:transition-none",
          open
            ? "border-brand-line-navy pointer-events-auto w-full opacity-100"
            : "w-14 border-transparent opacity-0",
        )}
      />
      {/* Os botões continuam montados quando fechada: os modais moram neles. */}
      <div
        className={clsx(
          sideClass,
          "pl-2",
          open ? openClass : [closedClass, "translate-x-8"],
        )}
      >
        {left}
      </div>
      <button
        type="button"
        onClick={() => {
          setOpen((current) => !current);
          onToggle();
        }}
        aria-label={open ? "Fechar ações" : "Abrir ações"}
        aria-expanded={open}
        className="fab-3d pointer-events-auto relative inline-flex h-13 w-13 shrink-0 items-center justify-center rounded-full"
      >
        <Plus
          size={24}
          className={clsx(
            "transition-transform duration-300 motion-reduce:transition-none",
            open && "rotate-45",
          )}
        />
        {!open && badge > 0 ? (
          <span className="border-brand-gold bg-brand-panel text-brand-text absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full border px-1 text-[10px] font-semibold">
            +{badge}
          </span>
        ) : null}
      </button>
      <div
        className={clsx(
          sideClass,
          "pr-2",
          open ? openClass : [closedClass, "-translate-x-8"],
        )}
      >
        {right}
      </div>
    </nav>
  );
}
