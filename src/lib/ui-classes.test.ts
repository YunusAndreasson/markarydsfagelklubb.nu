import { readdirSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { expect, it } from "vitest"

/**
 * Class names the site doesn't use (.claude/rules/ui.md). The tokens in
 * global.css change with the light and dark themes; a raw palette colour or a
 * `dark:` class stays behind when they do. shadcn's own files are exempt.
 */
const BANNED: Record<string, RegExp> = {
  "a raw palette colour (use a token: bg-primary, text-muted-foreground)":
    /\b(?:bg|text|border|fill|stroke|ring|outline|decoration|from|via|to|accent|caret|divide|shadow)-(?:red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone)-\d{2,3}\b/,
  "a dark: class (the tokens carry the theme)": /(?<![\w-])dark:[\w[-]/,
  "space-x/space-y (use gap-*)": /(?<![\w-])-?space-[xy]-/,
}

it("styles with the tokens, never around them", () => {
  const src = fileURLToPath(new URL("../", import.meta.url))
  const files = readdirSync(src, { recursive: true, encoding: "utf8" }).filter(
    (file) =>
      /\.(astro|tsx?)$/.test(file) &&
      !file.endsWith(".test.ts") &&
      !file.startsWith("components/ui/")
  )
  expect(files.length).toBeGreaterThan(100)
  const found = files.flatMap((file) =>
    readFileSync(`${src}${file}`, "utf8")
      .split("\n")
      .flatMap((line, index) =>
        Object.entries(BANNED)
          .filter(([, pattern]) => pattern.test(line))
          .map(([what]) => `${file}:${index + 1} has ${what}`)
      )
  )
  expect(found).toEqual([])
})
