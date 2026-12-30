import type { ActivityEntry } from "../types";

/** A página do assunto da atividade, ou null quando não há uma. */
export function activityDestination(activity: ActivityEntry): string | null {
  const member = activity.message.match(/^Novo membro! @([\w.-]+)/)?.[1];
  if (member) return `/${member}`;

  const meta = activity.metadata ?? {};
  if (activity.type === "favorited_user") {
    return meta.targetUsername ? `/${String(meta.targetUsername)}` : null;
  }
  if (meta.tmdbPersonId) return `/actor/${String(meta.tmdbPersonId)}`;

  const id = meta.providerExternalId;
  if (!id) return null;
  // Episódio e temporada são sempre de série, mesmo sem o tipo.
  const isSeries =
    activity.type === "watched_episode" ||
    Boolean(meta.season) ||
    meta.mediaType === "series" ||
    meta.mediaType === "anime";
  if (isSeries) return `/serie/${String(id)}`;
  const isMovie =
    activity.type === "watched_movie" || meta.mediaType === "movie";
  if (isMovie) return `/filme/${String(id)}`;
  // Documentário não diz se é filme ou série; sem certeza, não vira link.
  return null;
}
