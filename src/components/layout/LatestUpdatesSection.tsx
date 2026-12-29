import { Link } from "wouter";
import { CHANGELOGS } from "../../data/changelogs";

// Novidades a menos de uma semana da mais recente aparecem junto com ela.
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const recentUpdates = CHANGELOGS.filter(
  (entry) => Date.parse(CHANGELOGS[0].date) - Date.parse(entry.date) < WEEK_MS,
);

export default function LatestUpdatesSection() {
  if (recentUpdates.length === 0) return null;

  return (
    <section className="rounded-3xl border border-brand-line-navy bg-brand-panel p-5">
      <h2 className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold">
        Últimas atualizações
      </h2>
      <div className="mt-4 space-y-4 text-xs leading-relaxed text-brand-text-muted">
        {recentUpdates.map((update) => (
          <div key={update.date}>
            <p className="mb-2 font-semibold text-brand-text">
              {update.date.slice(8)}/{update.date.slice(5, 7)} - NEW
            </p>
            <ul className="list-inside list-disc space-y-1.5 pl-1 text-brand-text-muted/90">
              {(update.summaryItems ?? update.items.slice(0, 3)).map((item) => (
                <li
                  key={
                    typeof item === "string"
                      ? item
                      : `${item.before}-${item.linkHref}`
                  }
                >
                  {typeof item === "string" ? (
                    item
                  ) : (
                    <>
                      {item.before}
                      <Link
                        href={item.linkHref}
                        className="text-brand-gold underline decoration-brand-gold/50 underline-offset-2 transition hover:text-brand-text"
                      >
                        {item.linkText}
                      </Link>
                      {item.after}
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p>
          Bugs notáveis devem ser encaminhados ao nosso e-mail,{" "}
          <a
            href="mailto:contato@cinerats.com"
            className="text-brand-gold underline decoration-brand-gold/50 underline-offset-2 transition hover:text-brand-text"
          >
            contato@cinerats.com
          </a>
        </p>
      </div>
    </section>
  );
}
