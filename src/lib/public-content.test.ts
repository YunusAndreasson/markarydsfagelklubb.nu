import { createClient } from "@supabase/supabase-js"
import { expect, it, vi } from "vitest"
import type { Database } from "./database.types"
import {
  latestEventStartBefore,
  listArticleYears,
  listSitemapContent,
  loadNavigation,
  searchPages,
} from "./public-content"

it("keeps archive years in Stockholm time and distinguishes a failed read", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json([{ published_at: "2023-12-31T23:30:00Z" }]))
    .mockResolvedValueOnce(Response.json([]))
    .mockResolvedValueOnce(Response.json({ message: "Unavailable" }, { status: 503 }))
  const db = createClient<Database>("https://example.test", "test-key", {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch },
  })
  const now = new Date("2025-12-31T23:30:00Z")
  const log = vi.spyOn(console, "error").mockImplementation(() => {})
  try {
    expect(await listArticleYears(db, now)).toEqual([2026, 2025, 2024])
    expect(await listArticleYears(db, now)).toEqual([])
    expect(await listArticleYears(db, now)).toBeNull()
  } finally {
    log.mockRestore()
  }
})

it("distinguishes an unavailable navigation tree from an empty one", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json([]))
    .mockResolvedValueOnce(Response.json({ message: "Unavailable" }, { status: 503 }))
  const db = createClient<Database>("https://example.test", "test-key", {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch },
  })
  const log = vi.spyOn(console, "error").mockImplementation(() => {})
  try {
    expect(await loadNavigation(db)).toMatchObject({ available: true, tree: { roots: [] } })
    expect(await loadNavigation(db)).toMatchObject({
      available: false,
      menu: [],
      tree: { roots: [] },
    })
  } finally {
    log.mockRestore()
  }
})

it("resolves a child whose parent is beyond the first navigation batch", async () => {
  const pages = Array.from({ length: 1001 }, (_, index) => ({
    id: index + 1,
    parent_id: index === 0 ? 1001 : null,
    kind: "page",
    slug: `page-${index + 1}`,
    title: "Sida",
    description: "",
    link_url: null,
    show_in_menu: false,
    sort_order: index,
  }))
  const db = createClient<Database>("https://example.test", "test-key", {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: async (input) => {
        const params = new URL(String(input)).searchParams
        const after = Number(params.get("id")?.slice(3))
        return Response.json(
          pages.filter((page) => page.id > after).slice(0, Number(params.get("limit")))
        )
      },
    },
  })
  const { tree } = await loadNavigation(db)
  expect(tree.byId.get(1)?.path).toBe("/page-1001/page-1")
  expect(tree.unreachable).toEqual([])
})

it("detects more matching pages without returning the extra result", async () => {
  const rows = [1, 2, 3].map((id) => ({ id, title: "Utflykt", description: "" }))
  const db = createClient<Database>("https://example.test", "test-key", {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: async (input) => {
        const params = new URL(String(input)).searchParams
        expect(params.get("order")).toBe("title.asc,id.asc")
        return Response.json(rows.slice(0, Number(params.get("limit"))))
      },
    },
  })
  expect(await searchPages(db, "utflykt", 2)).toEqual({ rows: rows.slice(0, 2), hasMore: true })
  expect(await searchPages(db, "utflykt", 3)).toEqual({ rows, hasMore: false })
})

it("excludes ongoing events from the programme archive link but keeps them in month navigation", async () => {
  const queries: URLSearchParams[] = []
  const db = createClient<Database>("https://example.test", "test-key", {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: async (url) => {
        queries.push(new URL(String(url)).searchParams)
        return Response.json([])
      },
    },
  })
  const cutoff = new Date("2026-10-31T23:00:00Z")
  await latestEventStartBefore(db, cutoff, { endedOnly: true })
  await latestEventStartBefore(db, cutoff)

  const [archive, previousMonth] = queries
  expect(archive.get("starts_at")).toBe(`lt.${cutoff.toISOString()}`)
  expect(archive.get("or")).toBe(`(ends_at.is.null,ends_at.lt."${cutoff.toISOString()}")`)
  expect(previousMonth.get("starts_at")).toBe(archive.get("starts_at"))
  expect(previousMonth.has("or")).toBe(false)
})

it("reads events past the sitemap's first database batch", async () => {
  const events = Array.from({ length: 1001 }, (_, index) => ({
    id: index + 1,
    slug: `event-${index + 1}`,
    updated_at: "2026-09-19T10:00:00Z",
  }))
  const db = createClient<Database>("https://example.test", "test-key", {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: async (input) => {
        const url = new URL(String(input))
        if (!url.pathname.endsWith("/events")) return Response.json([])
        const after = Number(url.searchParams.get("id")?.slice(3))
        const limit = Number(url.searchParams.get("limit"))
        expect(url.searchParams.get("order")).toBe("id.asc")
        return Response.json(events.filter((event) => event.id > after).slice(0, limit))
      },
    },
  })
  expect((await listSitemapContent(db))?.events).toEqual(events)
})
