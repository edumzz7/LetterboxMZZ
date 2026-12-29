import { Film } from "lucide-react";
import { Link } from "wouter";
import { useOscarPredictions } from "../../hooks/useOscarPredictions";
import { OSCAR_CATEGORIES } from "../../utils/oscar";
import { Skeleton } from "../ui/LoadingSkeleton";

interface OscarPredictionsSectionProps {
  userId: string;
  canEdit: boolean;
  /** Onde o dono do perfil escolhe: a lista de cotados. */
  nomineesHref?: string;
}

export default function OscarPredictionsSection({
  userId,
  canEdit,
  nomineesHref,
}: OscarPredictionsSectionProps) {
  const { predictionsQuery } = useOscarPredictions(userId);
  const predictions = predictionsQuery.data ?? [];

  return (
    <section className="flex flex-col gap-4">
      <p className="text-sm text-brand-text-muted">
        {canEdit && nomineesHref ? (
          <>
            Escolha com a seta nas{" "}
            <Link
              href={nomineesHref}
              className="underline underline-offset-2 hover:text-brand-text"
            >
              Indicações
            </Link>
            . Vale um palpite por categoria.
          </>
        ) : (
          "Palpites salvos deste usuário"
        )}
      </p>

      {predictionsQuery.isLoading ? (
        <div
          role="status"
          aria-label="Carregando palpites do Oscar"
          className="grid gap-3 md:grid-cols-2 md:gap-x-10"
        >
          {OSCAR_CATEGORIES.map(([id]) => (
            <Skeleton key={id} className="h-14" />
          ))}
        </div>
      ) : (
        <ul className="grid md:grid-cols-2 md:gap-x-10">
          {OSCAR_CATEGORIES.map(([id, label]) => {
            const pick = predictions.find((p) => p.category === id);
            return (
              <li
                key={id}
                className="flex min-w-0 items-center gap-3 border-b border-brand-ink/10 py-2.5"
              >
                <div className="flex h-14 w-10 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-brand-card">
                  {pick?.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w92${pick.poster_path}`}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Film size={14} className="text-brand-text-muted/50" />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-[11px] uppercase tracking-[0.12em] text-brand-text-muted">
                    {label}
                  </h3>
                  <p
                    className={`truncate text-sm ${pick ? "font-medium text-brand-text" : "text-brand-text-muted"}`}
                    title={pick?.title}
                  >
                    {pick?.title ?? "Sem palpite"}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
