import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import MovieCard from "./MovieCard";

vi.mock("../../hooks/usePersonalMovies", () => ({
  usePersonalMovieMutations: () => ({
    addMovieMutation: { mutate: vi.fn(), isPending: false },
  }),
}));
vi.mock("../../service/tmdb", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../service/tmdb")>()),
  findMovieIdByTitle: vi.fn(async () => 99),
}));

const movie = {
  id: "1",
  user_id: "u",
  titulo: "Filme X",
  ano_lancamento: 2020,
  capa_url: null,
  plataforma_slug: null,
  status: "watched" as const,
  source: "manual" as const,
  source_movie_id: "123",
  created_at: "2026-01-01T00:00:00Z",
};

it("links the poster and the title to the movie page, apart from the action buttons", () => {
  render(<MovieCard movie={movie} canEdit currentUserId="u" />);

  const links = screen.getAllByRole("link");
  expect(links).toHaveLength(2);
  links.forEach((link) => expect(link).toHaveAttribute("href", "/filme/123"));
  screen
    .getAllByRole("button")
    .forEach((button) => expect(button.closest("a")).toBeNull());
});

it("without a TMDB id it is not a link and looks the movie up on click", async () => {
  const { hook, history } = memoryLocation({ record: true });
  render(
    <Router hook={hook}>
      <MovieCard
        movie={{ ...movie, source_movie_id: null }}
        currentUserId="u"
      />
    </Router>,
  );

  expect(screen.queryByRole("link")).toBeNull();
  await userEvent.click(screen.getByRole("heading", { name: "Filme X" }));
  await vi.waitFor(() => expect(history.at(-1)).toBe("/filme/99"));
});
