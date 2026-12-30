import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import AddSeriesDialog from "./AddSeriesDialog";

afterEach(cleanup);

vi.mock("../../service/tmdb", () => ({
  searchSeries: async () => [{ id: 1, name: "Série X" }],
  getTvWatchProviders: async () => [],
  getTvDetails: async () => ({
    number_of_episodes: 50,
    seasons: [1, 2, 3, 4, 5].map((n) => ({
      season_number: n,
      episode_count: 10,
    })),
  }),
}));

it("salva até o último episódio visto da temporada escolhida", async () => {
  const onSubmit = vi.fn().mockResolvedValue(undefined);
  render(
    <AddSeriesDialog
      defaultStatus="watching"
      isPending={false}
      onSubmit={onSubmit}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: /add serie/i }));
  fireEvent.change(screen.getByLabelText(/titulo da serie/i), {
    target: { value: "Série" },
  });
  fireEvent.click(await screen.findByText("Série X", {}, { timeout: 2000 }));
  await screen.findByText("5 temporadas");
  fireEvent.change(screen.getByLabelText("Temporada"), {
    target: { value: "3" },
  });
  fireEvent.change(screen.getByLabelText(/último episódio visto/i), {
    target: { value: "4" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Adicionar" }));

  await vi.waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        temporada: 3,
        episodios_vistos: 4,
        total_episodios: 10,
      }),
    ),
  );
});
