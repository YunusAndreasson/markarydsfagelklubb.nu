import { readdirSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

import { DEFAULT_EVENT_KIND, EVENT_KINDS, isEventKind, publicEventKindLabel } from "./event-kind"

describe("event kinds", () => {
  it("are exactly the values the events table accepts", () => {
    // Apart, the admin offers a kind that the save then refuses. The last
    // migration to set the constraint wins.
    const folder = new URL("../../supabase/migrations/", import.meta.url)
    const accepted = readdirSync(folder)
      .sort()
      .flatMap((file) => [
        ...readFileSync(new URL(file, folder), "utf8").matchAll(
          /check \(kind in \(('exkursion'[^)]*)\)\)/g
        ),
      ])
      .at(-1)?.[1]
    expect(accepted?.split(",").map((value) => value.trim().slice(1, -1))).toEqual([...EVENT_KINDS])
  })
})

describe("isEventKind", () => {
  it("accepts the list and rejects everything else", () => {
    expect(isEventKind("exkursion")).toBe(true)
    for (const bad of ["", "Exkursion", "möte", "utflykt", null, 3]) {
      expect(isEventKind(bad), String(bad)).toBe(false)
    }
  })
})

describe("publicEventKindLabel", () => {
  it("gives the Swedish word", () => {
    expect(publicEventKindLabel("exkursion")).toBe("Exkursion")
    expect(publicEventKindLabel("tavling")).toBe("Tävling")
  })

  it("says nothing for the default, which carries no information", () => {
    expect(publicEventKindLabel(DEFAULT_EVENT_KIND)).toBeNull()
  })

  it("says nothing for a value it doesn't know, rather than printing it raw", () => {
    expect(publicEventKindLabel("utflykt")).toBeNull()
  })
})
