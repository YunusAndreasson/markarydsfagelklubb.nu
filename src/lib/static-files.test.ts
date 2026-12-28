import { readdirSync } from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"
import { expect, it } from "vitest"
import config from "../../cloudflare.config"

const ROOT = new URL("../../", import.meta.url)

/** Must stay the array form, which this type checks. */
const patterns: string[] = config.worker.assets.runWorkerFirst

/** `/path*` as Cloudflare reads it: `*` is any run of characters. */
function matches(pattern: string, path: string): boolean {
  const parts = pattern.split("*").map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
  return new RegExp(`^${parts.join(".*")}$`).test(path)
}

it("serves every file in public/ without waking the Worker", () => {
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
  // to runWorkerFirst in cloudflare.config.ts.
  expect(missing).toEqual([])
})
