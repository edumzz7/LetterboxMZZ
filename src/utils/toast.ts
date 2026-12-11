export interface Toast {
  message: string;
  tone: "success" | "error";
  onUndo?: () => void;
}

let current: Toast | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

export function dismissToast() {
  clearTimeout(timer);
  current = null;
  listeners.forEach((listener) => listener());
}

export function showToast(
  message: string,
  { tone = "success", onUndo }: Partial<Omit<Toast, "message">> = {},
) {
  clearTimeout(timer);
  current = { message, tone, onUndo };
  listeners.forEach((listener) => listener());
  timer = setTimeout(dismissToast, 4000);
}

export function showErrorToast(error: unknown) {
  const detail = error instanceof Error ? ` ${error.message}` : "";
  showToast(`Não deu certo.${detail}`, { tone: "error" });
}

export const getToast = () => current;

export function subscribeToToast(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
