import type { APIContext } from "astro"
import { afterEach, expect, it, vi } from "vitest"

import { onRequest } from "./middleware"

/**
 * The admin gate as a request meets it. The policy itself is tested in
 * admin-access.test.ts; these hold what the middleware feeds it and does with
 * the answer. The Supabase client is real, except for the two answers a test
 * needs to choose: whose token it is, and what the database says.
 */

const test = vi.hoisted(() => ({
  claims: null as { sub: string } | null,
  profile: () => Response.json([]) as Response,
  cookieHeaders: {} as Record<string, string>,
}))

vi.mock("astro:middleware", () => ({ defineMiddleware: (handler: unknown) => handler }))
vi.mock("cloudflare:workers", () => ({
  env: {
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
  },
}))
vi.mock("@supabase/ssr", async () => {
  const { createClient } = await import("@supabase/supabase-js")
  return {
    createServerClient: (
      url: string,
      key: string,
      options: { cookies: { setAll: (cookies: [], headers: Record<string, string>) => void } }
    ) => {
      const client = createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        global: { fetch: async () => test.profile() },
      })
      vi.spyOn(client.auth, "getClaims").mockImplementation(async () => {
        options.cookies.setAll([], test.cookieHeaders)
        return { data: test.claims && { claims: test.claims }, error: null } as never
      })
      return client
    },
  }
})

const PAGE = "the admin page"

async function visit(path: string): Promise<Response> {
  const url = new URL(path, "https://markarydsfagelklubb.nu")
  const context = {
    url,
    request: new Request(url),
    isPrerendered: false,
    locals: {},
    redirect: (location: string, status: number) =>
      new Response(null, { status, headers: { Location: location } }),
  }
  const response = await onRequest(context as unknown as APIContext, async () => new Response(PAGE))
  if (!response) throw new Error("the middleware returned no response")
  return response
}

afterEach(() => {
  test.claims = null
  test.profile = () => Response.json([])
  test.cookieHeaders = {}
  vi.restoreAllMocks()
})

it("keeps a signed-in member who isn't the administrator out of /admin", async () => {
  // Sign-up is open for the app, so a valid session proves nothing here.
  test.claims = { sub: "member" }
  test.profile = () => Response.json([{ is_admin: false }])
  const response = await visit("/admin/larm?sida=2")
  expect(response.status).toBe(303)
  expect(response.headers.get("Location")).toBe("/admin/login?next=%2Fadmin%2Flarm%3Fsida%3D2")
  expect(await response.text()).not.toContain(PAGE)
})

it("answers 503, neither the page nor a refusal, when the admin flag can't be read", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  test.claims = { sub: "admin" }
  test.profile = () => Response.json({ message: "permission denied" }, { status: 403 })
  const response = await visit("/admin")
  expect(response.status).toBe(503)
  expect(await response.text()).not.toContain(PAGE)
})

it("lets the administrator in, on a response no cache may keep", async () => {
  test.claims = { sub: "admin" }
  test.profile = () => Response.json([{ is_admin: true }])
  // What @supabase/ssr asks for when it renews the session's cookies.
  test.cookieHeaders = { Expires: "0", Pragma: "no-cache" }
  const response = await visit("/admin")
  expect(await response.text()).toBe(PAGE)
  expect(response.headers.get("Cache-Control")).toBe("private, no-store")
  expect(response.headers.get("Expires")).toBe("0")
  expect(response.headers.get("Pragma")).toBe("no-cache")
})
