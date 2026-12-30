import clsx from "clsx";
import { House } from "lucide-react";
import { cloneElement, isValidElement, useState } from "react";
import { Link } from "wouter";
import type { ReactElement, ReactNode } from "react";
import { APP_NAVIGATION_TABS, type AppTab } from "../../utils/navigation";

interface HeaderProps {
  activeTab: AppTab;
  /** URL of each tab, so the tabs are real links. */
  tabHref: (tab: AppTab) => string;
  canAccessOscars: boolean;
  canAccessHome: boolean;
  /** Desktop shortcut to the logged user's dashboard (mobile uses the bottom bar). */
  dashboardHref?: string;
  onGoDashboard?: () => void;
  searchSlot?: ReactNode;
  rightSlot?: ReactNode;
  hideTabs?: boolean;
  hideTabsOnDesktop?: boolean;
  onBack?: () => void;
  title?: ReactNode;
  onToggleSidebar?: () => void;
  subSlot?: ReactNode;
}

const Header = ({
  activeTab,
  tabHref,
  canAccessOscars,
  canAccessHome,
  dashboardHref,
  onGoDashboard,
  searchSlot,
  rightSlot,
  hideTabs,
  hideTabsOnDesktop,
  onBack,
}: HeaderProps) => {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const tabs = APP_NAVIGATION_TABS.map((tab) => ({
    ...tab,
    show:
      tab.id === "home"
        ? canAccessHome
        : tab.id === "oscars"
          ? canAccessOscars
          : true,
  }));

  return (
    <>
      <header className="brand-marquee fixed inset-x-0 top-0 z-40 w-screen overflow-visible border-b border-brand-line-navy bg-brand-panel shadow-[0_12px_36px_rgb(var(--brand-shade)/0.2)]">
        <div className="mx-auto grid w-full max-w-425 grid-cols-1 items-center gap-3 border-b border-brand-ink/5 px-4 py-3 sm:px-6 lg:grid-cols-[auto_1fr_auto] lg:gap-5 lg:px-8">
          {/* text-box trims the font's extra ascent so the caps share the icons' vertical center. */}
          <div className="flex items-center gap-3 justify-self-center lg:justify-self-start">
            <Link
              href="/"
              aria-label="Ir para a página inicial"
              className="text-xl font-semibold tracking-[0.12em] uppercase text-brand-text transition hover:opacity-80 sm:text-2xl lg:[text-box:trim-both_cap_alphabetic]"
            >
              <span className="text-brand-gold">C</span>ine
              <span className="text-brand-gold">R</span>ats
            </Link>
            {dashboardHref && (
              <>
                <span aria-hidden="true" className="text-brand-line lg:hidden">
                  |
                </span>
                <Link
                  href={dashboardHref}
                  onClick={onGoDashboard}
                  aria-label="Ir para a minha dashboard"
                  title="Minha dashboard"
                  // A margem negativa mantém o toque de 44px sem aumentar a barra.
                  className="-mx-3 -my-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-brand-ink transition hover:bg-brand-ink/5 hover:text-brand-gold lg:mx-0 lg:my-0"
                >
                  <House size={20} />
                </Link>
              </>
            )}
          </div>
          <div className="flex w-full min-w-0 justify-center">
            {isValidElement(searchSlot)
              ? cloneElement(
                  searchSlot as ReactElement<{
                    mobileOpen?: boolean;
                    mobileAlwaysExpanded?: boolean;
                    onMobileOpenChange?: (open: boolean) => void;
                  }>,
                  {
                    mobileOpen: mobileSearchOpen,
                    mobileAlwaysExpanded: true,
                    onMobileOpenChange: setMobileSearchOpen,
                  },
                )
              : searchSlot}
          </div>
          <div className="hidden items-center justify-end gap-2 lg:flex">
            {rightSlot}
          </div>
        </div>

        {!hideTabs && (
          <nav
            className={clsx(
              "mx-auto flex min-h-14 w-full max-w-425 items-center justify-center gap-0 overflow-x-auto px-4 sm:px-6 lg:px-8",
              hideTabsOnDesktop && "lg:hidden",
            )}
          >
            {onBack && (
              <button
                onClick={onBack}
                className="p-2 text-brand-gold hover:bg-brand-ink/5 rounded-lg transition"
                aria-label="Voltar"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
            )}
            {tabs
              .filter((tab) => tab.show !== false)
              .map((tab) => (
                <Link
                  key={tab.id}
                  href={tabHref(tab.id)}
                  aria-current={activeTab === tab.id ? "page" : undefined}
                  className={clsx(
                    "whitespace-nowrap border-r border-brand-ink/10 px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] transition last:border-r-0 sm:px-5 sm:text-xs",
                    activeTab === tab.id
                      ? "text-brand-gold font-semibold border-b-2 border-b-brand-gold"
                      : "text-brand-text-muted hover:text-brand-text",
                  )}
                >
                  {tab.label}
                </Link>
              ))}
          </nav>
        )}
      </header>
      {/* Reserva a altura da barra fixa: abaixo de lg, logo e busca ficam em duas linhas. */}
      <div
        aria-hidden="true"
        className={clsx(
          "shrink-0",
          hideTabs
            ? "h-26 sm:h-28 lg:h-17"
            : hideTabsOnDesktop
              ? "h-31 lg:h-17"
              : "h-31",
        )}
      />
    </>
  );
};

export default Header;
