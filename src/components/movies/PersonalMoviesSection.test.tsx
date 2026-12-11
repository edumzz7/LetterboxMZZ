import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import PersonalMoviesSection from "./PersonalMoviesSection";

const mutation = { mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false };
vi.mock("../../hooks/usePersonalMovies", () => ({
  usePersonalMovies: () => ({
    moviesQuery: {
      isLoading: false,
      data: [
        { id: "1", titulo: "Visto", status: "watched" },
        { id: "2", titulo: "Na lista", status: "watchlist" },
      ],
    },
    addMovieMutation: mutation,
    updatePlatformMutation: mutation,
    updateStatusMutation: mutation,
    deleteMovieMutation: mutation,
  }),
}));
vi.mock("../../hooks/useSocialActions", () => ({
  useSocialActions: () => ({ rateMutation: mutation }),
}));
vi.mock("./MovieCard", () => ({
  default: ({ movie }: { movie: { titulo: string } }) => (
    <article>{movie.titulo}</article>
  ),
}));

const hrefs = (filter: "watched" | "watchlist") =>
  filter === "watched" ? "/u/filmes" : "/u/filmes/watchlist";

it("lists only the movies of the filter it receives", () => {
  render(
    <PersonalMoviesSection
      userId="u"
      canEdit={false}
      filter="watchlist"
      filterHref={hrefs}
    />,
  );
  expect(screen.getAllByText("Na lista").length).toBeGreaterThan(0);
  expect(screen.queryByText("Visto")).toBeNull();
});

it("renders the sub-tabs as links to their URLs", () => {
  render(
    <PersonalMoviesSection
      userId="u"
      canEdit={false}
      filter="watched"
      filterHref={hrefs}
    />,
  );
  expect(screen.getByRole("link", { name: "Vistos" })).toHaveAttribute(
    "href",
    "/u/filmes",
  );
  expect(screen.getByRole("link", { name: "Watchlist" })).toHaveAttribute(
    "href",
    "/u/filmes/watchlist",
  );
});

it("locks the watchlist for visitors", () => {
  render(
    <PersonalMoviesSection
      userId="u"
      canEdit={false}
      publicReadOnly
      filter="watchlist"
      filterHref={hrefs}
    />,
  );
  expect(screen.queryByText("Na lista")).toBeNull();
  expect(screen.getByRole("link", { name: "entre" })).toBeInTheDocument();
});
