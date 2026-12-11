// Per-history-entry memory (scroll position and "ver mais" state) so browser Back lands where the user left.
// Each entry gets a key stored in history.state; a PUSH creates an entry without one, a POP returns to one that has it.
const PREFIX = "cinerats_entry:";
const TICK_MS = 16;
const STABLE_TICKS = 12;
const MAX_RESTORE_MS = 3000;

export function currentEntryKey(): string | undefined {
  return (window.history.state as { entryKey?: string } | null)?.entryKey;
}

export function ensureEntryKey(): string {
  const existing = currentEntryKey();
  if (existing) return existing;
  const entryKey =
    Math.random().toString(36).slice(2) + Date.now().toString(36);
  window.history.replaceState(
    { ...(window.history.state as object | null), entryKey },
    "",
  );
  return entryKey;
}

export function loadEntryValue<T>(name: string): T | undefined {
  const key = currentEntryKey();
  if (!key) return undefined;
  try {
    const raw = sessionStorage.getItem(`${PREFIX}${key}:${name}`);
    return raw === null ? undefined : (JSON.parse(raw) as T);
  } catch {
    return undefined;
  }
}

export function saveEntryValue(
  name: string,
  value: unknown,
  key = currentEntryKey(),
) {
  if (!key) return;
  try {
    sessionStorage.setItem(`${PREFIX}${key}:${name}`, JSON.stringify(value));
  } catch {
    // shortcut: storage full or blocked (private mode), position is simply not restored; upgrade if it matters
  }
}

let cancelActive: (() => void) | null = null;
export const isRestoring = () => cancelActive !== null;

/**
 * Scrolls to `target` once the page is tall enough, retrying every tick while the
 * content loads, and stops when it stayed there, after MAX_RESTORE_MS or on user input.
 * Uses timers, not requestAnimationFrame, which browsers pause while the window is hidden.
 * shortcut: if the content never gets tall enough (cache expired), it ends at the page bottom.
 */
export function startScrollRestore(target: number) {
  cancelActive?.();
  const started = performance.now();
  const inputs = ["wheel", "touchstart", "keydown", "mousedown"] as const;
  let timer = 0;
  let stable = 0;
  const stop = () => {
    clearTimeout(timer);
    inputs.forEach((type) => window.removeEventListener(type, stop));
    cancelActive = null;
  };
  const tick = () => {
    if (Math.abs(window.scrollY - target) > 1) {
      window.scrollTo(0, target);
      stable = 0;
    } else {
      stable += 1;
    }
    if (
      stable >= STABLE_TICKS ||
      performance.now() - started > MAX_RESTORE_MS
    ) {
      stop();
      return;
    }
    timer = window.setTimeout(tick, TICK_MS);
  };
  inputs.forEach((type) =>
    window.addEventListener(type, stop, { passive: true }),
  );
  cancelActive = stop;
  timer = window.setTimeout(tick, TICK_MS);
}
