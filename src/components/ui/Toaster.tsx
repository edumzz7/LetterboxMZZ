import { useSyncExternalStore } from "react";
import { CheckCircle2, CircleAlert, X } from "lucide-react";
import { dismissToast, getToast, subscribeToToast } from "../../utils/toast";

export default function Toaster() {
  const toast = useSyncExternalStore(subscribeToToast, getToast);

  return (
    // Below lg it sits above the fixed quick-actions bar.
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-200 flex justify-center lg:bottom-6 lg:left-auto lg:right-6"
    >
      {toast && (
        <div className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-xl border border-brand-line bg-brand-field py-1 pl-4 pr-1 text-sm text-brand-text shadow-2xl shadow-black/60 lg:w-auto">
          {toast.tone === "error" ? (
            <CircleAlert size={18} className="shrink-0 text-red-400" />
          ) : (
            <CheckCircle2 size={18} className="shrink-0 text-brand-gold" />
          )}
          <span className="min-w-0 flex-1 wrap-break-word py-2">
            {toast.message}
          </span>
          {toast.onUndo && (
            <button
              type="button"
              onClick={() => {
                toast.onUndo?.();
                dismissToast();
              }}
              className="min-h-11 shrink-0 rounded-lg px-3 font-semibold text-brand-gold hover:bg-brand-gold/10"
            >
              Desfazer
            </button>
          )}
          <button
            type="button"
            aria-label="Fechar aviso"
            onClick={dismissToast}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-brand-text-muted hover:text-brand-text"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
