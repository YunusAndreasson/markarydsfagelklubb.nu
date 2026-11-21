import { expect, it, vi } from "vitest"
import { keys } from "./artportalen/store"
import { readObsarYear } from "./obsar-data"

vi.mock("@/lib/worker-env", () => ({ readObsarKv: () => null }))

it("serves a historical year when its data is available before the archive index", async () => {
  const stats = { year: 1993 }
  const get = vi.fn(async (key: string) => {
    if (key === keys.history) throw new Error("index unavailable")
    return key === keys.year(1993) ? stats : null
  })
  const kv = { get, put: vi.fn() }
  expect(await readObsarYear(kv, 1993, 2026)).toEqual({ years: [1993, 2026], stats })
  expect(await readObsarYear(kv, 1994, 2026)).toBe("unavailable")
})

it("keeps indexed and current years navigable while their statistics are missing", async () => {
  const kv = {
    get: vi.fn(async (key: string) => (key === keys.history ? { years: [{ year: 1993 }] } : null)),
    put: vi.fn(),
  }
  const archive = { years: [1993, 2026], stats: null }
  expect(await readObsarYear(kv, 1993, 2026)).toEqual(archive)
  expect(await readObsarYear(kv, 2026, 2026)).toEqual(archive)
  expect(await readObsarYear(kv, 1994, 2026)).toBeNull()
})

it("keeps the current year available when the statistics store is offline", async () => {
  expect(await readObsarYear(null, 2026, 2026)).toEqual({ years: [2026], stats: null })
  expect(await readObsarYear(null, 1993, 2026)).toBe("unavailable")
})
