import { ArrowBigUp, Film, Loader2, UserRound } from "lucide-react";
import { Link, useSearchParams } from "wouter";
import { useOscarPredictions } from "../../hooks/useOscarPredictions";
import { useOscarNominees } from "../../queries/oscar";
import type { OscarNominee, OscarNomineeList } from "../../service/oscar";
import {
  ACTING_CATEGORIES,
  categorySlug,
  nomineePick,
  OSCAR_CATEGORIES,
} from "../../utils/oscar";

const TIERS = [
  ["favorite", "Favoritos"],
  ["possible", "Possibilidades"],
  ["shortlist", "Pré-lista oficial"],
] as const;

// 24px é a menor área de toque acessível; sem borda, só o ícone aparece.
const voteClass =
  "inline-flex size-6 items-center justify-center rounded-sm text-brand-gold transition enabled:hover:scale-110 focus-visible:outline-2 focus-visible:outline-brand-gold disabled:cursor-default";

const linkClass =
  "rounded-sm transition hover:text-brand-gold focus-visible:outline-2 focus-visible:outline-brand-gold";

function NomineeCard({
  nominee,
  category,
  list,
  picked,
  pending,
  onVote,
}: {
  nominee: OscarNominee;
  category: string;
  list: OscarNomineeList;
  picked: boolean;
  pending: boolean;
  /** Ausente para o visitante, que é levado a criar a conta. */
  onVote?: () => void;
}) {
  const film = list.films[nominee.tmdbId];
  const people = (nominee.personIds ?? []).map((id) => list.people[id]);
  const person = ACTING_CATEGORIES.has(category) ? people[0] : undefined;
  const title = person?.name ?? film.title;
  const image = person ? person.profilePath : film.posterPath;
  const href = person ? `/actor/${person.tmdbId}` : `/filme/${film.tmdbId}`;
  const Fallback = person ? UserRound : Film;

  return (
    <li className="flex min-w-0 gap-3 md:flex-col md:gap-2">
      <Link
        href={href}
        aria-label={title}
        className="relative flex h-32 w-20 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-brand-card focus-visible:outline-2 focus-visible:outline-brand-gold md:aspect-2/3 md:h-auto md:w-full"
      >
        {image ? (
          <img
            src={`https://image.tmdb.org/t/p/w342${image}`}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <Fallback size={28} className="text-brand-text-muted" />
        )}
      </Link>
      <div className="min-w-0 space-y-1">
        <Link href={href} className={`block text-sm font-medium ${linkClass}`}>
          {title}
        </Link>
        <p className="text-xs leading-relaxed text-brand-text-muted">
          {person ? (
            <Link href={`/filme/${film.tmdbId}`} className={linkClass}>
              {film.title}
            </Link>
          ) : category === "best_director" ? (
            people.map((director, index) => (
              <span key={director.tmdbId}>
                {index > 0 && ", "}
                <Link
                  href={`/director/${director.tmdbId}`}
                  className={linkClass}
                >
                  {director.name}
                </Link>
              </span>
            ))
          ) : (
            nominee.country ||
            (people.length
              ? people.map((writer) => writer.name).join(", ")
              : film.directors.join(", "))
          )}
        </p>
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs tabular-nums text-brand-text-muted">
            {nominee.votes ?? 0} {nominee.votes === 1 ? "palpite" : "palpites"}
          </span>
          {onVote ? (
            <button
              type="button"
              aria-pressed={picked}
              aria-label={`Votar em ${title}`}
              title={picked ? "Tirar meu palpite" : undefined}
              disabled={pending}
              onClick={onVote}
              className={voteClass}
            >
              <ArrowBigUp
                size={17}
                className={picked ? "fill-current" : ""}
                aria-hidden
              />
            </button>
          ) : (
            <Link
              href="/cadastro"
              aria-label={`Entrar para votar em ${title}`}
              className={voteClass}
            >
              <ArrowBigUp size={17} aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}

export default function OscarPage({ userId }: { userId?: string }) {
  const { data: list, isLoading, isError, refetch } = useOscarNominees();
  const { predictionsQuery, savePredictionMutation } = useOscarPredictions(
    userId ?? null,
  );
  const [searchParams, setSearchParams] = useSearchParams();
  const slug = searchParams.get("categoria");
  const category: string = (OSCAR_CATEGORIES.find(
    ([, label]) => categorySlug(label) === slug,
  ) ?? OSCAR_CATEGORIES[0])[0];
  // replace: trocar de categoria não enche o histórico do Voltar.
  const setCategory = (label: string) =>
    setSearchParams(
      { categoria: categorySlug(label) },
      { replace: true, state: window.history.state },
    );
  const nominees = list?.categories[category] ?? [];
  const categoryLabel = OSCAR_CATEGORIES.find(([id]) => id === category)?.[1];
  const saving = savePredictionMutation.isPending
    ? savePredictionMutation.variables
    : undefined;
  const pickedId =
    saving?.category === category
      ? saving.tmdbId
      : predictionsQuery.data?.find((pick) => pick.category === category)
          ?.tmdb_id;

  return (
    <div className="space-y-6">
      <p className="max-w-2xl text-sm leading-relaxed text-brand-text-muted">
        Essa ainda não é uma lista oficial, e sim uma pré-lista com base em
        algumas reportagens.
      </p>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-brand-gold" size={32} />
        </div>
      ) : isError || !list ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-300">
          <p>Não foi possível carregar a lista.</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-3 rounded-lg border border-red-500/40 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em]"
          >
            Tentar de novo
          </button>
        </div>
      ) : (
        <>
          <div
            role="group"
            aria-label="Categorias"
            className="scrollbar-none flex gap-1 overflow-x-auto md:flex-wrap md:overflow-visible"
          >
            {OSCAR_CATEGORIES.map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={category === id}
                onClick={() => setCategory(label)}
                className={`shrink-0 rounded px-3 py-2.5 text-xs transition focus-visible:outline-2 focus-visible:outline-brand-gold ${category === id ? "bg-brand-ink/10 font-semibold text-brand-gold" : "text-brand-text-muted hover:bg-brand-ink/5 hover:text-brand-text"}`}
              >
                {label}
              </button>
            ))}
          </div>

          <h3 className="text-2xl font-light text-brand-text">
            {categoryLabel}
          </h3>

          {savePredictionMutation.isError && (
            <p role="alert" className="text-sm text-red-300">
              Não foi possível salvar o seu palpite. Tente de novo.
            </p>
          )}

          {TIERS.map(([tier, label]) => {
            const group = nominees.filter((item) => item.tier === tier);
            if (!group.length) return null;
            return (
              <section key={tier}>
                <h4 className="mb-4 border-b border-brand-ink/10 pb-2 text-sm font-semibold uppercase tracking-[0.14em] text-brand-gold">
                  {label}
                </h4>
                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-[repeat(auto-fill,minmax(130px,1fr))] md:gap-x-5 md:gap-y-8">
                  {group.map((nominee) => {
                    const pick = nomineePick(category, nominee, list);
                    return (
                      <NomineeCard
                        key={`${category}-${nominee.tmdbId}-${nominee.personIds?.join("-") ?? ""}`}
                        nominee={nominee}
                        category={category}
                        list={list}
                        picked={pickedId === pick.tmdbId}
                        pending={
                          predictionsQuery.isLoading ||
                          savePredictionMutation.isPending
                        }
                        onVote={
                          userId
                            ? () =>
                                savePredictionMutation.mutate(
                                  pickedId === pick.tmdbId
                                    ? { category, tmdbId: null }
                                    : { category, ...pick },
                                )
                            : undefined
                        }
                      />
                    );
                  })}
                </ul>
              </section>
            );
          })}

          <p className="border-t border-brand-ink/10 pt-4 text-xs text-brand-text-muted">
            Fontes:{" "}
            {list.sources.map((source, index) => (
              <span key={source.url}>
                {index > 0 && " · "}
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2 hover:text-brand-text"
                >
                  {source.label}
                </a>
              </span>
            ))}
          </p>
        </>
      )}
    </div>
  );
}
