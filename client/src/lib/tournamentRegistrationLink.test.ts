import { describe, expect, it } from "vitest";
import {
  getRegistrationTournamentId,
  tournamentRegistrationPath,
} from "./tournamentRegistrationLink";
import { getDiscordLoginUrl } from "./discordLogin";

describe("tournament registration links", () => {
  it("preserves the selected tournament through Discord login", () => {
    const path = tournamentRegistrationPath(24);
    expect(path).toBe("/teams?register=24");
    expect(getRegistrationTournamentId("?register=24")).toBe(24);
    expect(getDiscordLoginUrl(path)).toContain(encodeURIComponent(path));
  });
  it.each([
    "",
    "?register=0",
    "?register=-1",
    "?register=1.5",
    "?register=abc",
    "?register=99999999999999999999",
  ])("rejects invalid event IDs: %s", search => {
    expect(getRegistrationTournamentId(search)).toBeNull();
  });
});
