import { type Kv, store } from "@/lib/artportalen/store"
import { readObsarKv } from "@/lib/worker-env"

/**
 * The Obsar pages' one door to the statistics. They read what the scheduled
 * jobs wrote to KV and nothing else: no page calls Artportalen, so no visitor
 * waits on it and none can reach the key.
 */
export function obsarStore(): Kv | null {
  const kv = readObsarKv()
  if (!kv) console.error("obsar: server_misconfigured", { problem: "OBSAR KV binding is missing" })
  return kv
}

/** A year and its archive index can arrive independently in KV. */
export async function readObsarYear(kv: Kv | null, year: number, thisYear: number) {
  const [history, stats] = await Promise.all([
    kv ? store.readHistory(kv).catch(() => undefined) : undefined,
    kv ? store.readYear(kv, year).catch(() => undefined) : undefined,
  ])
  const years = new Set(history?.years.map((entry) => entry.year))
  if (year !== thisYear && !years.has(year) && !stats) {
    return history === undefined || stats === undefined ? ("unavailable" as const) : null
  }
  years.add(year)
  years.add(thisYear)
  return { years: [...years], stats: stats ?? null }
}

export { OBSAR_PAGES } from "@/lib/obsar"
export { store }

export const ARTPORTALEN_REPORT_URL = "https://www.artportalen.se/"
