import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import * as appData from "../../service/appData";
import * as tmdb from "../../service/tmdb";
import type { PersonalMovie } from "../../types";
import { dismissToast } from "../../utils/toast";
import Toaster from "../ui/Toaster";
import MovieDetailScreen from "./MovieDetailScreen";

vi.mock("../../service/appData");
vi.mock("../../service/tmdb");

const dune: PersonalMovie = {
  id: "entry-1",
  user_id: "user-1",
  titulo: "Duna",
  ano_lancamento: 2021,
  capa_url: null,
  plataforma_slug: null,
  status: "watchlist",
  source: "manual",
  source_movie_id: "438631",
  created_at: "2026-12-01T00:00:00Z",
};

function renderMovie(
  id: string,
  saved: PersonalMovie[],
  currentUserId: string | null = "user-1",
) {
  vi.mocked(tmdb.getMovieDetailsWithFallback).mockResolvedValue({
    id: Number(id),
    title: "Duna",
    release_date: "2021-09-15",
  } as never);
  vi.mocked(appData.listPersonalMovies).mockResolvedValue(saved);
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <MovieDetailScreen id={id} currentUserId={currentUserId} />
      <Toaster />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  dismissToast();
  vi.resetAllMocks();
  vi.mocked(tmdb.getMovieCredits).mockResolvedValue({
    cast: [],
    crew: [],
  } as never);
  vi.mocked(tmdb.getMovieWatchProviders).mockResolvedValue([]);
  vi.mocked(tmdb.getMovieSimilarWithFallback).mockResolvedValue([]);
  vi.mocked(tmdb.getMovieYouTubeTrailer).mockResolvedValue(null);
  vi.mocked(appData.listUsers).mockResolvedValue([]);
  vi.mocked(appData.getMovieCineratsStats).mockResolvedValue(null as never);
});

it("confirms a removal and restores the movie on undo", async () => {
  vi.mocked(appData.addPersonalMovie).mockResolvedValue(dune);
  renderMovie("438631", [dune]);

  const button = await screen.findByRole("button", { name: "Na Watchlist" });
  expect(button).toHaveAttribute("aria-pressed", "true");
  await userEvent.click(button);
  expect(await screen.findByText("Removido da watchlist: Duna")).toBeVisible();

  await userEvent.click(screen.getByRole("button", { name: "Desfazer" }));
  expect(await screen.findByText("Adicionado à watchlist: Duna")).toBeVisible();
  expect(appData.addPersonalMovie).toHaveBeenCalledWith(
    "user-1",
    expect.objectContaining({ source_movie_id: "438631", status: "watchlist" }),
  );
});

it("shows the failure and does not treat a same-title movie as saved", async () => {
  vi.mocked(appData.addPersonalMovie).mockRejectedValue(
    new Error("Sem conexão."),
  );
  // 841 is Dune (1984); only the 2021 movie is on the list.
  renderMovie("841", [dune]);

  const button = await screen.findByRole("button", { name: "Watchlist" });
  await userEvent.click(button);

  expect(await screen.findByText("Não deu certo. Sem conexão.")).toBeVisible();
  expect(button).toHaveAttribute("aria-pressed", "false");
  expect(appData.deletePersonalMovie).not.toHaveBeenCalled();
});

it("skips the login-only requests for visitors", async () => {
  renderMovie("438631", [], null);

  await screen.findByRole("heading", { name: /Duna/ });
  expect(appData.listRankedUsers).not.toHaveBeenCalled();
  expect(appData.getMovieCineratsStats).not.toHaveBeenCalled();
});

it("lists who watched the movie when the count is clicked", async () => {
  vi.mocked(appData.listRankedUsers).mockResolvedValue([
    { id: "user-2", username: "monique", display_name: "Monique" },
    { id: "user-3", username: "teo", display_name: "Téo" },
  ] as never);
  vi.mocked(appData.getMovieCineratsStats).mockResolvedValue({
    watchersCount: 1,
    watcherIds: ["user-2"],
    averageRating: 0,
    reviews: [],
  } as never);
  renderMovie("438631", []);

  await userEvent.click(
    await screen.findByRole("button", { name: /1 membro/ }),
  );
  expect(screen.getByRole("link", { name: /Monique/ })).toHaveAttribute(
    "href",
    "/monique",
  );
  expect(screen.queryByText("Téo")).toBeNull();
});
