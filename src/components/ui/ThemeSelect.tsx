import { THEME_OPTIONS, useTheme } from "../../hooks/useTheme";

export default function ThemeSelect() {
  const [theme, setTheme] = useTheme();

  return (
    <fieldset className="grid grid-cols-3 gap-1 rounded-xl border border-brand-line bg-brand-field p-1 text-xs text-brand-text">
      <legend className="sr-only">Aparência</legend>
      {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
        <label
          key={value}
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-2 transition hover:bg-brand-ink/5 has-checked:bg-brand-gold has-checked:font-semibold has-checked:text-brand-bg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-gold"
        >
          <input
            type="radio"
            name="theme"
            value={value}
            checked={theme === value}
            onChange={() => setTheme(value)}
            className="sr-only"
          />
          <Icon size={14} /> {label}
        </label>
      ))}
    </fieldset>
  );
}
