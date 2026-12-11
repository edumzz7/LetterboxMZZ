import { useEffect, useState } from "react";
import { loadEntryValue, saveEntryValue } from "../utils/scrollRestoration";

/**
 * useState that survives Back: the value is remembered per history entry and read
 * back only when the component mounts on an entry already visited (Back/Forward).
 * shortcut: not re-read while the component stays mounted across entries, upgrade if lists share one instance.
 */
export function useRestoredState<T>(name: string, initial: T) {
  const [value, setValue] = useState<T>(
    () => loadEntryValue<T>(name) ?? initial,
  );
  useEffect(() => saveEntryValue(name, value), [name, value]);
  return [value, setValue] as const;
}
