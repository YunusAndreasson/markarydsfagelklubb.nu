import { expect, it } from "vitest"
import { leagueFrames } from "./league-frames"

it("samples weekly counts and includes the final partial week", () => {
  const result = leagueFrames(2024, "2024-01-16", [
    { name: "Sanna", curve: ["2024-01-01", "2024-01-07", "2024-01-07", "2024-01-16"] },
    { name: "Karin", curve: [] },
  ])
  expect(result).toEqual({
    dates: ["2024-01-07", "2024-01-14", "2024-01-16"],
    runners: [{ name: "Sanna", counts: [3, 3, 4] }],
  })
})

it("does not repeat the final date when it lands exactly on a frame", () => {
  expect(leagueFrames(2024, "2024-01-07", []).dates).toEqual(["2024-01-07"])
})
