import { describe, expect, it } from "vitest";
import type { OscarNomineeList } from "../service/oscar";
import { nomineePick } from "./oscar";

const list = {
  films: { "1": { tmdbId: "1", title: "Filme", posterPath: "/f.jpg" } },
  people: {
    "7": { tmdbId: "7", name: "Ana", profilePath: "/a.jpg" },
    "8": { tmdbId: "8", name: "Bia", profilePath: null },
  },
} as unknown as OscarNomineeList;
const nominee = {
  tmdbId: "1",
  personIds: ["7", "8"],
  tier: "favorite" as const,
  certain: false,
};

describe("nomineePick", () => {
  it("guarda a pessoa em atuação e direção, o filme nas demais", () => {
    expect(nomineePick("best_supporting_actor", nominee, list)).toEqual({
      tmdbId: "7",
      title: "Ana",
      posterPath: "/a.jpg",
    });
    expect(nomineePick("best_director", nominee, list).title).toBe("Ana e Bia");
    expect(nomineePick("original_screenplay", nominee, list)).toEqual({
      tmdbId: "1",
      title: "Filme",
      posterPath: "/f.jpg",
    });
  });
});
