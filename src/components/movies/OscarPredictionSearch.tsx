// Busca livre de palpites, escondida por enquanto: os palpites saem da seta na
// lista de cotados. Guardada para voltar a ser usada, se for preciso.
import { useEffect, useState } from "react";
import { Loader2, Search } from "lucide-react";
import {
  searchMovies,
  searchPeople,
  type TMDBMovie,
  type TMDBPerson,
} from "../../service/tmdb";

type Result = TMDBMovie | TMDBPerson;

interface OscarPredictionSearchProps {
  type: "movie" | "person";
  placeholder: string;
  disabled?: boolean;
  onSelect: (tmdbId: string, title: string, posterPath: string) => void;
}

export default function OscarPredictionSearch({
  type,
  placeholder,
  disabled,
  onSelect,
}: OscarPredictionSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    const delayDebounce = setTimeout(async () => {
      try {
        const res =
          type === "movie"
            ? await searchMovies(query)
            : await searchPeople(query);
        setResults(res.slice(0, 10));
      } catch (err) {
        console.error("Search failed:", err);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [query, type]);

  return (
    <div className="flex flex-col gap-2">
      <label className="flex items-center gap-2 border-b border-brand-ink/10 pb-2">
        <Search size={16} className="text-brand-text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none"
        />
        {loading && (
          <Loader2 size={16} className="animate-spin text-brand-gold" />
        )}
      </label>
      <ul>
        {results.map((item) => {
          const title = "title" in item ? item.title : item.name;
          const image =
            "poster_path" in item ? item.poster_path : item.profile_path;
          return (
            <li key={item.id}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onSelect(String(item.id), title, image ?? "")}
                className="w-full py-2 text-left text-sm hover:text-brand-gold"
              >
                {title}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
