import { distanceKm } from "./alert-place"
import type { Sighting } from "./artportalen/types"

/**
 * Artportalen's reports at the club's lokaler (2026-11-17): the last month of
 * reports in the kommun (`Recent` in KV), each placed at the lokal nearest to
 * it within a kilometre.
 *
 * Distance, not the place name: Artportalen's sites are named by whoever made
 * them ("Dammarna, Örnafälla, Tånnerydsdammen"), and the club's lokaler by the
 * app, so the names rarely match. A lokal is a single point, and a report from
 * the far shore of its lake is still a report from the lokal, hence a kilometre
 * rather than the 300 m a larm gets.
 *
 * As with larm (`homeLokalId`), the nearest lokal wins and only one does: six
 * pairs of lokaler are within 200 m of each other, and a report counted at both
 * would be counted twice.
 */

/** How far a report may be from a lokal and still be "at" it. */
export const REPORT_KM = 1

/**
 * A report whose own position is vaguer than this is placed nowhere. A report
 * filed as "Markaryd" carries the whole town's 2 km and could be at any of a
 * dozen lokaler.
 */
export const TRUSTED_METRES = 1000

/** How many species a lokal's line names, newest first. */
export const REPORT_SPECIES = 5

export type ReportLokal = { id: number; latitude: number | null; longitude: number | null }

/** The lokal a report was made at, or null. */
export function reportLokalId(report: Sighting, lokaler: readonly ReportLokal[]): number | null {
  const at = report.position
  if (!at || (at.metres !== null && at.metres > TRUSTED_METRES)) return null
  let best: { id: number; km: number } | null = null
  for (const lokal of lokaler) {
    if (lokal.latitude === null || lokal.longitude === null) continue
    const km = distanceKm(lokal.latitude, lokal.longitude, at.latitude, at.longitude)
    if (km <= REPORT_KM && (!best || km < best.km)) best = { id: lokal.id, km }
  }
  return best?.id ?? null
}

/** A single lokal's reports, preserving the directory's nearest-place rule. */
export function reportsAtLokal(
  reports: readonly Sighting[],
  lokal: ReportLokal,
  directory: readonly ReportLokal[]
): Sighting[] {
  const { latitude, longitude } = lokal
  if (latitude === null || longitude === null) return []

  return reports.filter((report) => {
    const at = report.position
    return (
      at &&
      distanceKm(latitude, longitude, at.latitude, at.longitude) <= REPORT_KM &&
      reportLokalId(report, directory) === lokal.id
    )
  })
}

export type LokalReports = {
  count: number
  /** ISO start of the newest report. */
  last: string
  /** The species reported, newest first, at most {@link REPORT_SPECIES}. */
  species: string[]
}

/** Summarizes each lokal in one pass over the newest-first reports. */
export function summarizeReportsByLokal(
  reports: readonly Sighting[],
  lokaler: readonly ReportLokal[]
): Map<number, LokalReports> {
  const summaries = new Map<number, LokalReports>()
  for (const report of reports) {
    const id = reportLokalId(report, lokaler)
    if (id === null) continue
    const summary = summaries.get(id)
    if (!summary) {
      summaries.set(id, { count: 1, last: report.start, species: [report.name] })
      continue
    }
    summary.count++
    if (summary.species.length < REPORT_SPECIES && !summary.species.includes(report.name)) {
      summary.species.push(report.name)
    }
  }
  return summaries
}
