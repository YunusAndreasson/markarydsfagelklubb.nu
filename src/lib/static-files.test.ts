import { readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"
import { expect, it } from "vitest"

const ROOT = new URL("../../", import.meta.url)

/** The `run_worker_first` patterns in wrangler.jsonc. Must stay the array form. */
function workerFirst(): string[] {
  const config = readFileSync(new URL("wrangler.jsonc", ROOT), "utf8")
  const list = /"run_worker_first":\s*\[([^\]]*)\]/.exec(config)?.[1] ?? ""
  return [...list.matchAll(/"([^"]+)"/g)].map((match) => match[1] ?? "")
}

/** `/path*` as Cloudflare reads it: `*` is any run of characters. */
function matches(pattern: string, path: string): boolean {
  const parts = pattern.split("*").map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
  return new RegExp(`^${parts.join(".*")}$`).test(path)
}

it("serves every file in public/ without waking the Worker", () => {
  const patterns = workerFirst()
  expect(patterns, "the pages run the Worker first").toContain("/*")
  const excluded = patterns.filter((one) => one.startsWith("!")).map((one) => one.slice(1))
  const folder = fileURLToPath(new URL("public/", ROOT))
  const files = readdirSync(folder, { recursive: true, withFileTypes: true })
    // _headers and _redirects configure Cloudflare and are never served.
    .filter((entry) => entry.isFile() && !entry.name.startsWith("_"))
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)))
  expect(files).toContain("robots.txt")
  const missing = files.filter((file) => !excluded.some((one) => matches(one, `/${file}`)))
  // Each one listed here costs a Worker invocation per request: add "!/<file>"
  // to run_worker_first in wrangler.jsonc.
  expect(missing).toEqual([])
})
