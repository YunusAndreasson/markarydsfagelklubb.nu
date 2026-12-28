import { readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"
import { expect, it } from "vitest"
import config from "../../cloudflare.config"

const ROOT = new URL("../../", import.meta.url)

/** Must stay the array form, which this type checks. */
const assets: { runWorkerFirst: string[] } = config.worker.assets

/** `/path*` as Cloudflare reads it: `*` is any run of characters. */
function matches(pattern: string, path: string): boolean {
  const parts = pattern.split("*").map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
  return new RegExp(`^${parts.join(".*")}$`).test(path)
}

const runsWorkerFirst = (path: string) => assets.runWorkerFirst.some((one) => matches(one, path))

/** Every file under `folder`, as a path from it. */
function filesIn(folder: string): string[] {
  const root = fileURLToPath(new URL(folder, ROOT))
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(root, join(entry.parentPath, entry.name)))
}

it("serves every file in public/ without waking the Worker", () => {
  // _headers and _redirects configure Cloudflare and are never served.
  const files = filesIn("public/").filter((file) => !file.startsWith("_"))
  expect(files).toContain("robots.txt")
  expect(files.filter((file) => runsWorkerFirst(`/${file}`))).toEqual([])
  expect(runsWorkerFirst("/_astro/page.js")).toBe(false)
})

it("sends every prerendered page through the Worker, for its redirects", () => {
  const prerendered = filesIn("src/pages/")
    .filter(
      (file) =>
        !readFileSync(new URL(`src/pages/${file}`, ROOT), "utf8").includes(
          "export const prerender = false"
        )
    )
    .map((file) => `/${file.replace(/\.\w+$/, "")}`)
  expect(prerendered).toContain("/404")
  // Each one listed here is a file to Cloudflare, so www and http answer with a second copy
  // of it: add it to runWorkerFirst in cloudflare.config.ts.
  expect(prerendered.filter((page) => !runsWorkerFirst(page))).toEqual([])
})

it("leaves a missing file to the Worker, so that no browser keeps it as missing", () => {
  expect(assets).not.toHaveProperty("notFoundHandling")
  expect(assets.runWorkerFirst.filter((one) => one.startsWith("!"))).toEqual([])
})
