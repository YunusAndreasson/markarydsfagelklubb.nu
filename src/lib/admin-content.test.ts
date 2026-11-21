import { createClient } from "@supabase/supabase-js"
import { expect, it, vi } from "vitest"
import { deleteMedia, listArticles, listEvents, listPageRows } from "./admin-content"
import type { Database } from "./database.types"

it("does not report success when deleting media affected no database row", async () => {
  const db = createClient<Database>("https://example.test", "test-key", {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: async () => Response.json([]) },
  })
  const log = vi.spyOn(console, "error").mockImplementation(() => {})
  try {
    const result = await deleteMedia(db, {
      id: 1,
      storage_prefix: "2026/11/test",
      format: "webp",
      widths: [480],
    })
    expect(result).toEqual({ ok: false, reason: "failed" })
    expect(log).toHaveBeenCalledWith("mafk-web: delete media matched no row")
  } finally {
    log.mockRestore()
  }
})

it("loads the entire admin page tree and discards partial results on failure", async () => {
  const rows = Array.from({ length: 1000 }, (_, index) => ({ id: index + 1 }))
  let fail = false
  const db = createClient<Database>("https://example.test", "test-key", {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: async (input) => {
        const params = new URL(String(input)).searchParams
        if (params.get("id") === "gt.0") return Response.json(rows)
        expect(params.get("id")).toBe("gt.1000")
        if (fail) return Response.json({ message: "Read failed" }, { status: 400 })
        return Response.json([{ id: 1001, status: "draft" }])
      },
    },
  })
  expect((await listPageRows(db)).data?.at(-1)).toEqual({ id: 1001, status: "draft" })
  fail = true
  expect(await listPageRows(db)).toMatchObject({ data: null, error: { message: "Read failed" } })
})

it("bounds admin list reads and applies the waiting filter before pagination", async () => {
  const queries: URLSearchParams[] = []
  const db = createClient<Database>("https://example.test", "test-key", {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: async (input) => {
        queries.push(new URL(String(input)).searchParams)
        return Response.json([])
      },
    },
  })
  const now = new Date("2026-11-21T12:00:00Z")
  await listArticles(db, { limit: 5, waitingAt: now })
  await listArticles(db, { offset: 50, limit: 51 })
  await listEvents(db, { offset: 50, limit: 51 })
  expect(queries[0].get("limit")).toBe("5")
  expect(queries[0].get("or")).toBe(
    `(status.neq.published,published_at.is.null,published_at.gt."${now.toISOString()}")`
  )
  expect(queries[1].get("order")).toBe("published_at.desc.nullsfirst,id.desc")
  expect(queries[1].get("offset")).toBe("50")
  expect(queries[1].get("limit")).toBe("51")
  expect(queries[2].get("order")).toBe("starts_at.desc,id.desc")
  expect(queries[2].get("offset")).toBe("50")
  expect(queries[2].get("limit")).toBe("51")
})
