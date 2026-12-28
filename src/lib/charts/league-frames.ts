export const LEAGUE_RACE_SIZE = 12

export type LeagueRunner = { name: string; counts: number[] }

/** Sample the sorted first-sighting dates at the weekly playback frames. */
export function leagueFrames(
  year: number,
  until: string,
  observers: readonly { name: string; curve?: readonly string[] }[]
): { dates: string[]; runners: LeagueRunner[] } {
  const dates: string[] = []
  for (let day = 7; ; day += 7) {
    const date = new Date(Date.UTC(year, 0, day)).toISOString().slice(0, 10)
    if (date >= until) break
    dates.push(date)
  }
  dates.push(until)

  const runners: LeagueRunner[] = []
  for (const { name, curve } of observers) {
    if (!curve?.length) continue
    let count = 0
    const counts = dates.map((date) => {
      while (count < curve.length && curve[count] <= date) count++
      return count
    })
    runners.push({ name, counts })
    if (runners.length === LEAGUE_RACE_SIZE) break
  }
  return { dates, runners }
}
