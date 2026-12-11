import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import SeriesCard from "./SeriesCard";

it("opens the stored series, not the first homonym found by title", async () => {
  // A TMDB search for "The Curse" returns The Curse of Oak Island (60603) first.
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ results: [{ id: 60603 }] })),
  );
  const { hook, history } = memoryLocation({ record: true });

  render(
    <Router hook={hook}>
      <SeriesCard
        series={{
          id: "entry-1",
          user_id: "user-1",
          titulo: "The Curse",
          capa_url: null,
          status: "watching",
          temporada: 1,
          total_episodios: 10,
          episodios_vistos: 5,
          plataforma_slug: null,
          source_movie_id: "114655",
          created_at: "2026-12-02T00:00:00Z",
        }}
        canEdit
        currentUserId="user-1"
        onSaveProgress={vi.fn()}
        onDelete={vi.fn()}
        onRate={vi.fn()}
      />
    </Router>,
  );
  await userEvent.click(screen.getByAltText("The Curse"));

  await vi.waitFor(() => expect(history.at(-1)).toBe("/serie/114655"));
});
