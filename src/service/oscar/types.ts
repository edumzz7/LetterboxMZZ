export interface OscarFilm {
  tmdbId: string;
  title: string;
  originalTitle: string;
  releaseDate: string | null;
  runtime: number | null;
  posterPath: string | null;
  directors: string[];
}

export interface OscarPerson {
  tmdbId: string;
  name: string;
  profilePath: string | null;
}

export interface OscarNominee {
  tmdbId: string;
  personIds?: string[];
  tier: "favorite" | "possible" | "shortlist";
  /** Marked with a padlock by the source. */
  certain: boolean;
  country?: string;
  /** How many members picked it. */
  votes?: number;
}

export interface OscarNomineeList {
  edition: number;
  sources: { label: string; url: string }[];
  sourceUpdatedAt: string;
  films: Record<string, OscarFilm>;
  people: Record<string, OscarPerson>;
  categories: Record<string, OscarNominee[]>;
}
