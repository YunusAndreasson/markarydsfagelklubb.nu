import { accessSync, readFileSync } from "node:fs"

const assets = new URL("../.cloudflare/output/v1/workers/default/assets/", import.meta.url)
const html = readFileSync(new URL("404.html", assets), "utf8")
const fonts = []
const styles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((match) => match[1])

for (const [link] of html.matchAll(/<link\b[^>]*>/g)) {
  const href = /\bhref="(\/[^"]+)"/.exec(link)?.[1]
  if (!href) continue
  if (link.includes('rel="stylesheet"')) {
    styles.push(readFileSync(new URL(href.slice(1), assets), "utf8"))
  }
  if (link.includes('rel="preload"') && link.includes('as="font"')) fonts.push(href)
}

for (const font of fonts) {
  accessSync(new URL(font.slice(1), assets))
  if (!styles.some((style) => style.includes(font))) {
    throw new Error(`The built layout preloads a font its styles do not use: ${font}`)
  }
}

console.log(`Verified ${fonts.length} font preloads against the built stylesheet`)
