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

it("shows only the watchlist, without status tabs, on the watchlist page", () => {
  render(<PersonalMoviesSection userId="u" canEdit={false} watchlistOnly />);
  expect(screen.getAllByText("Na lista").length).toBeGreaterThan(0);
  expect(screen.queryByText("Visto")).toBeNull();
  expect(screen.queryByRole("button", { name: "Vistos" })).toBeNull();
});
