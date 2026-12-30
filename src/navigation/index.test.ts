import { describe, expect, it } from "vitest";
import { activityDestination } from ".";

const at = (type: string, metadata: Record<string, unknown>) =>
  activityDestination({
    id: "1",
    user_id: "u",
    message: "",
    mcoins_delta: 0,
    created_at: "",
    type,
    metadata,
  });

describe("activityDestination", () => {
  it("leva ao assunto da atividade", () => {
    const id = { providerExternalId: "671" };
    expect(at("watched_movie", id)).toBe("/filme/671");
    expect(at("watched_episode", id)).toBe("/serie/671");
    expect(at("reviewed_media", { ...id, mediaType: "series" })).toBe(
      "/serie/671",
    );
    expect(at("added_to_watchlist", { ...id, mediaType: "movie" })).toBe(
      "/filme/671",
    );
    expect(at("favorited_user", { targetUsername: "lila" })).toBe("/lila");
    expect(at("favorited_person", { tmdbPersonId: 31 })).toBe("/actor/31");
    expect(at("reviewed_media", id)).toBeNull();
  });
});
