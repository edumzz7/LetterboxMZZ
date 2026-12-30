import type { OscarNominee, OscarNomineeList } from "../service/oscar";

/** Os ids são os mesmos da lista de cotados e do enum `oscar_category` da API. */
export const OSCAR_CATEGORIES = [
  ["best_picture", "Melhor Filme"],
  ["best_director", "Direção"],
  ["best_actor", "Ator"],
  ["best_actress", "Atriz"],
  ["best_supporting_actor", "Ator Coadjuvante"],
  ["best_supporting_actress", "Atriz Coadjuvante"],
  ["original_screenplay", "Roteiro Original"],
  ["adapted_screenplay", "Roteiro Adaptado"],
  ["best_international_film", "Filme Internacional"],
  ["animated_feature", "Animação"],
  ["cinematography", "Fotografia"],
  ["editing", "Montagem"],
  ["casting", "Elenco"],
  ["score", "Trilha Sonora"],
  ["visual_effects", "Efeitos Visuais"],
  ["sound", "Som"],
] as const;

/** Nome da categoria no endereço: "Ator Coadjuvante" vira "ator-coadjuvante". */
export const categorySlug = (label: string) =>
  label
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replaceAll(" ", "-");

export const ACTING_CATEGORIES = new Set([
  "best_actor",
  "best_actress",
  "best_supporting_actor",
  "best_supporting_actress",
]);

/**
 * O que um indicado vira num palpite: a pessoa em atuação e direção, o filme
 * nas demais. A API conta os votos pelo mesmo ID.
 */
export function nomineePick(
  category: string,
  nominee: OscarNominee,
  list: OscarNomineeList,
) {
  const film = list.films[nominee.tmdbId];
  const people = (nominee.personIds ?? []).map((id) => list.people[id]);
  const person =
    ACTING_CATEGORIES.has(category) || category === "best_director"
      ? people[0]
      : undefined;

  if (!person) {
    return {
      tmdbId: film.tmdbId,
      title: film.title,
      posterPath: film.posterPath ?? "",
    };
  }
  return {
    tmdbId: person.tmdbId,
    // Dupla de direção vale um voto só, com os dois nomes.
    title:
      category === "best_director"
        ? people.map((director) => director.name).join(" e ")
        : person.name,
    posterPath: person.profilePath ?? "",
  };
}
