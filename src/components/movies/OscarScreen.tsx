import clsx from "clsx";
import type { ReactNode } from "react";
import { Link } from "wouter";
import OscarPage from "../public/OscarPage";

interface OscarScreenProps {
  /** Dono do perfil ou quem vota; sem ele a seta leva ao cadastro. */
  userId?: string;
  /** Só na própria aba: no perfil de outra pessoa entram apenas os palpites. */
  tabs?: {
    showPicks: boolean;
    nomineesHref: string;
    picksHref: string;
  };
  picks?: ReactNode;
}

export default function OscarScreen({ userId, tabs, picks }: OscarScreenProps) {
  const Title = tabs || picks ? "h2" : "h1";
  const showPicks = tabs ? tabs.showPicks : Boolean(picks);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 border-b border-brand-line-soft pb-4 md:flex-row md:items-center md:gap-8">
        <Title className="text-xl font-light uppercase tracking-widest text-brand-gold md:text-2xl">
          Oscar 2027
        </Title>
        {tabs && (
          <nav
            aria-label="Seções do Oscar"
            className="flex items-center gap-4 text-xs font-light tracking-widest md:text-sm"
          >
            {[
              [tabs.nomineesHref, "Indicações", !tabs.showPicks] as const,
              [tabs.picksHref, "Meus Palpites", tabs.showPicks] as const,
            ].map(([href, label, active]) => (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "pb-1 transition-colors",
                  active
                    ? "border-b border-brand-gold text-brand-gold"
                    : "text-brand-text-muted hover:text-brand-text",
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
        )}
      </div>
      {showPicks ? picks : <OscarPage userId={userId} />}
    </section>
  );
}
