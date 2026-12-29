import type { SeriesStatus } from "../types";

export type AppTab =
  "home" | "dashboard" | "oscars" | "movies" | "series" | "reviews";

export const APP_NAVIGATION_TABS: Array<{
  id: AppTab;
  label: string;
  show?: boolean;
}> = [
  { id: "home", label: "Home" },
  { id: "movies", label: "Filmes" },
  { id: "series", label: "Séries" },
  { id: "reviews", label: "Comunidade" },
  { id: "oscars", label: "Oscar" },
  { id: "dashboard", label: "Perfil" },
];

export interface ProfileRoute {
  /** Null on `/feed`, which always belongs to the logged-in user. */
  username: string | null;
  tab: AppTab;
  /** Sub-tab of Filmes (watched/watchlist) and Séries (all three). */
  filter: SeriesStatus;
  /** Sub-tab "Meus Palpites" of Oscar (`/:username/oscar/palpites`). */
  picks?: boolean;
  /** Canonical URL when the path is a legacy alias. */
  redirect?: string;
}

const SECTION_TABS = new Map<string, AppTab>([
  ["filmes", "movies"],
  ["series", "series"],
  ["oscar", "oscars"],
  ["perfil", "dashboard"],
]);
const SERIES_FILTERS = new Map<string, SeriesStatus>([
  ["assistindo", "watching"],
  ["watchlist", "watchlist"],
]);

/** Same profile and tab, only the sub-tab differs (e.g. Vistos to Watchlist). */
export function isSameProfileSection(a: string, b: string) {
  const from = parseProfilePath(a);
  const to = parseProfilePath(b);
  return Boolean(
    from && to && from.username === to.username && from.tab === to.tab,
  );
}

/** Aceita qualquer grafia no endereço; a exata vence se houver duas contas parecidas. */
export function findByUsername<User extends { username: string }>(
  users: User[],
  username: string,
): User | undefined {
  return (
    users.find((user) => user.username === username) ??
    users.find((user) => user.username.toLowerCase() === username.toLowerCase())
  );
}

export function profileTabPath(
  username: string,
  tab: AppTab,
  filter: SeriesStatus = "watched",
) {
  switch (tab) {
    case "home":
      return `/${username}`;
    case "reviews":
      return "/feed";
    case "movies":
      return `/${username}/filmes${filter === "watchlist" ? "/watchlist" : ""}`;
    case "series":
      return `/${username}/series${filter === "watched" ? "" : filter === "watching" ? "/assistindo" : "/watchlist"}`;
    case "oscars":
      return `/${username}/oscar`;
    case "dashboard":
      return `/${username}/perfil`;
  }
}

export function oscarPicksPath(username: string) {
  return `${profileTabPath(username, "oscars")}/palpites`;
}

/** Maps a pathname to a profile tab; null when it is not a profile URL. */
export function parseProfilePath(path: string): ProfileRoute | null {
  const [username, section, sub, ...extra] = path.split("/").filter(Boolean);
  if (!username || extra.length) return null;
  if (!section) {
    return username === "feed"
      ? { username: null, tab: "reviews", filter: "watched" }
      : { username, tab: "home", filter: "watched" };
  }
  if (section === "watchlist" && !sub) {
    return {
      username,
      tab: "movies",
      filter: "watchlist",
      redirect: profileTabPath(username, "movies", "watchlist"),
    };
  }
  const tab = SECTION_TABS.get(section);
  if (!tab) return null;
  if (!sub) return { username, tab, filter: "watched" };
  if (tab === "oscars" && sub === "palpites") {
    return { username, tab, filter: "watched", picks: true };
  }
  const filter =
    tab === "movies"
      ? sub === "watchlist"
        ? "watchlist"
        : undefined
      : tab === "series"
        ? SERIES_FILTERS.get(sub)
        : undefined;
  return filter ? { username, tab, filter } : null;
}
