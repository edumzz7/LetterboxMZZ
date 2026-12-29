import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

export type ThemePreference = "light" | "dark" | "auto";

export const THEME_OPTIONS = [
  { value: "light", label: "Matinê", icon: Sun },
  { value: "dark", label: "Noturna", icon: Moon },
  { value: "auto", label: "Automático", icon: Monitor },
] as const;

const KEY = "cinerats-theme";

const read = (): ThemePreference => {
  const saved = localStorage.getItem(KEY);
  return saved === "light" || saved === "auto" ? saved : "dark";
};

const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};

const setTheme = (preference: ThemePreference) => {
  localStorage.setItem(KEY, preference);
  // O navegador só avisa as outras abas; este aviso atualiza a atual.
  window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
};

export const useTheme = () =>
  [useSyncExternalStore(subscribe, read), setTheme] as const;
