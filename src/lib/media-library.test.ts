import { createClient } from "@supabase/supabase-js"
import { expect, it } from "vitest"
import type { Database } from "./database.types"
import { listMedia } from "./media-library"

it("pages through the image library in both directions", async () => {
  const images = Array.from({ length: 5 }, (_, index) => ({ id: index + 1 }))
  const db = createClient<Database>("https://example.test", "test-key", {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: async (input) => {
        const params = new URL(String(input)).searchParams
        const [operator, cursor] = params.get("id")?.split(".") ?? []
        const matches = images.filter(({ id }) => {
          if (operator === "lt") return id < Number(cursor)
          if (operator === "gt") return id > Number(cursor)
          return true
        })
        if (params.get("order") === "id.desc") matches.reverse()
        return Response.json(matches.slice(0, Number(params.get("limit"))))
      },
    },
  })
  const first = await listMedia(db, { before: null, after: null, limit: 2 })
  const second = await listMedia(db, { before: first.older, after: null, limit: 2 })
  const last = await listMedia(db, { before: second.older, after: null, limit: 2 })
  expect(first).toMatchObject({ data: [{ id: 5 }, { id: 4 }], newer: null, older: 4 })
  expect(second).toMatchObject({ data: [{ id: 3 }, { id: 2 }], newer: 3, older: 2 })
  expect(last).toMatchObject({ data: [{ id: 1 }], newer: 1, older: null })
  expect(await listMedia(db, { before: null, after: last.newer, limit: 2 })).toEqual(second)
})
