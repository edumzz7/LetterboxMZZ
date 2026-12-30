import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import OscarPage from "./OscarPage";

const vote = vi.fn();
let picks: { category: string; tmdb_id: string }[] = [];
let saving: { category: string; tmdbId: string } | undefined;
vi.mock("../../hooks/useOscarPredictions", () => ({
  useOscarPredictions: () => ({
    predictionsQuery: { data: picks, isLoading: false },
    savePredictionMutation: {
      mutate: vote,
      isPending: Boolean(saving),
      variables: saving,
      isError: false,
    },
  }),
}));

vi.mock("../../queries/oscar", () => ({
  useOscarNominees: () => ({
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
    data: {
      sources: [{ label: "Omelete", url: "https://example.com" }],
      sourceUpdatedAt: "2026-12-18",
      films: { "10": { tmdbId: "10", title: "Filme A", directors: [] } },
      people: { "20": { tmdbId: "20", name: "Pessoa B", profilePath: null } },
      categories: {
        best_actor: [
          {
            tmdbId: "10",
            personIds: ["20"],
            tier: "favorite",
            certain: false,
            votes: 1,
          },
        ],
      },
    },
  }),
}));

describe("OscarPage", () => {
  beforeEach(() => {
    vote.mockClear();
    window.history.replaceState(null, "", "/oscar?categoria=ator");
    picks = [];
    saving = undefined;
  });

  it("vota com a seta na pessoa indicada", () => {
    render(<OscarPage userId="u1" />);

    fireEvent.click(screen.getByRole("button", { name: "Votar em Pessoa B" }));
    expect(vote).toHaveBeenCalledWith({
      category: "best_actor",
      tmdbId: "20",
      title: "Pessoa B",
      posterPath: "",
    });
  });

  it("marca o palpite já feito e leva o visitante ao cadastro", () => {
    picks = [{ category: "best_actor", tmdb_id: "20" }];
    const view = render(<OscarPage userId="u1" />);
    const button = screen.getByRole("button", { name: "Votar em Pessoa B" });
    expect(button).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(button);
    expect(vote).toHaveBeenCalledWith({
      category: "best_actor",
      tmdbId: null,
    });
    view.unmount();

    render(<OscarPage />);
    expect(
      screen.getByRole("link", { name: "Entrar para votar em Pessoa B" }),
    ).toHaveAttribute("href", "/cadastro");
  });

  it("desmarca o palpite anterior enquanto salva o novo", () => {
    picks = [{ category: "best_actor", tmdb_id: "20" }];
    saving = { category: "best_actor", tmdbId: "99" };
    render(<OscarPage userId="u1" />);

    expect(
      screen.getByRole("button", { name: "Votar em Pessoa B" }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("shows an acting nominee by person, linking person and film", () => {
    render(<OscarPage />);

    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("Ator");
    expect(screen.getByRole("link", { name: "Filme A" })).toHaveAttribute(
      "href",
      "/filme/10",
    );
    for (const link of screen.getAllByRole("link", { name: "Pessoa B" })) {
      expect(link).toHaveAttribute("href", "/actor/20");
    }
    expect(screen.getByText("1 palpite")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Omelete" })).toHaveAttribute(
      "href",
      "https://example.com",
    );
  });

  it("guarda a categoria no endereço", () => {
    render(<OscarPage />);
    fireEvent.click(screen.getByRole("button", { name: "Ator Coadjuvante" }));
    expect(window.location.search).toBe("?categoria=ator-coadjuvante");
    expect(
      screen.getByRole("heading", { name: "Ator Coadjuvante" }),
    ).toBeTruthy();
  });
});
