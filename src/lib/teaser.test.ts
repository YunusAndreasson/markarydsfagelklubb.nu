import { describe, expect, it } from "vitest"

import { type MediaImage, SITE_MEDIA_PUBLIC_PREFIX } from "./media"
import {
  bodyPhotos,
  isHeroWorthy,
  leadOpening,
  liftHero,
  pickTeaserImage,
  teaserText,
} from "./teaser"

const url = (name: string, width: number) =>
  `${SITE_MEDIA_PUBLIC_PREFIX}2026/05/${name}/${width}.webp`

describe("leadOpening's limits", () => {
  it("keeps escaped text escaped when it has to cut a long paragraph", () => {
    const long = "ord ".repeat(400)
    const { paragraphs } = leadOpening(`<p>&lt;script&gt;x &amp; y ${long}</p>`, "Rubrik")
    expect(paragraphs[0]).toMatch(/^&lt;script&gt;x &amp; y /)
  })

  it("says there is more when the article goes on under a heading", () => {
    const { more } = leadOpening("<p>Kort text.</p><h3>Resultat</h3>", "Rubrik")
    expect(more).toBe(true)
  })
})

/** As the WordPress import writes it: src, srcset, sizes, width, height, alt, loading. */
function imported(name: string, width: number, height: number, alt = ""): string {
  return `<img src="${url(name, 960)}" srcset="${url(name, 480)} 480w, ${url(name, 960)} 960w" sizes="(min-width: 40rem) 38rem, 100vw" width="${width}" height="${height}" alt="${alt}" loading="lazy" />`
}

/** As the editor writes it: src, alt, title, width, height, srcset, sizes, loading. */
function edited(name: string, width: number, height: number, alt = ""): string {
  return `<img src="${url(name, 960)}" alt="${alt}" width="${width}" height="${height}" srcset="${url(name, 480)} 480w, ${url(name, 960)} 960w" sizes="(min-width: 40rem) 38rem, 100vw" loading="lazy" />`
}

describe("bodyPhotos", () => {
  const bodyImages = (html: string, limit = Number.POSITIVE_INFINITY) =>
    Array.from(bodyPhotos(html, limit), ({ image }) => image)

  it("reads attributes by name, whichever order they were written in", () => {
    for (const tag of [
      imported("a", 2560, 1707, "Sävsparv"),
      edited("a", 2560, 1707, "Sävsparv"),
    ]) {
      expect(bodyImages(`<p>Text</p>${tag}`)).toEqual([
        {
          src: url("a", 960),
          srcset: `${url("a", 480)} 480w, ${url("a", 960)} 960w`,
          width: 2560,
          height: 1707,
          alt: "Sävsparv",
        },
      ])
    }
  })

  it("decodes the entities sanitize-html writes, &amp; last", () => {
    const [image] = bodyImages(
      imported("a", 1000, 700, "Gås &amp; and &quot;Kalle&quot; &amp;lt;3")
    )
    expect(image?.alt).toBe('Gås & and "Kalle" &lt;3')
  })

  it("finds an image inside a paragraph", () => {
    expect(bodyImages(`<p>${imported("a", 1000, 700)}</p>`)).toHaveLength(1)
  })

  it("skips anything that isn't the site's own media", () => {
    const foreign = '<img src="https://example.com/a.jpg" width="1000" height="700" alt="" />'
    const mixedSrcset = `<img src="${url("a", 960)}" srcset="https://example.com/a.jpg 480w" width="1000" height="700" alt="" />`
    expect(bodyImages(foreign + mixedSrcset)).toEqual([])
  })

  it("takes the width from the srcset when the tag has none, and leaves the height unknown", () => {
    const bare = `<img src="${url("a", 960)}" srcset="${url("a", 480)} 480w, ${url("a", 960)} 960w" alt="" />`
    const [image] = bodyImages(bare)
    expect(image?.width).toBe(960)
    expect(image?.height).toBe(0)
    expect(image && isHeroWorthy(image)).toBe(false)
  })

  it("stops at the limit", () => {
    const html = [1, 2, 3].map((n) => imported(`i${n}`, 1000, 700)).join("")
    expect(bodyImages(html, 2)).toHaveLength(2)
  })
})

describe("pickTeaserImage", () => {
  const cover: MediaImage = {
    storage_prefix: "2026/09/11111111-1111-1111-1111-111111111111",
    format: "webp",
    widths: [480, 960],
    width: 1200,
    height: 800,
    alt: "Omslag",
  }

  it("prefers the cover the editor chose", () => {
    const image = pickTeaserImage(cover, imported("body", 2560, 1707))
    expect(image?.alt).toBe("Omslag")
    expect(image?.width).toBe(1200)
  })

  it("prefers a large landscape photo over an earlier portrait one", () => {
    const html = imported("portrait", 1536, 2048) + imported("landscape", 2560, 1707)
    expect(pickTeaserImage(null, html)?.src).toBe(url("landscape", 960))
  })

  it("falls back to the first photo wide enough for a tile", () => {
    const html = imported("tiny", 300, 200) + imported("portrait", 768, 1024)
    expect(pickTeaserImage(null, html)?.src).toBe(url("portrait", 960))
  })

  it("gives none when every photo is too small, or there is none", () => {
    expect(pickTeaserImage(null, imported("tiny", 300, 200))).toBeNull()
    expect(pickTeaserImage(null, "<p>Bara text.</p>")).toBeNull()
  })

  it("looks only at the opening photos", () => {
    const portraits = [1, 2, 3, 4, 5, 6].map((n) => imported(`p${n}`, 768, 1024)).join("")
    const html = portraits + imported("late", 2560, 1707)
    expect(pickTeaserImage(null, html)?.src).toBe(url("p1", 960))
  })
})

describe("isHeroWorthy", () => {
  const image = { src: "", srcset: "", alt: "" }
  it("wants a large landscape photo", () => {
    expect(isHeroWorthy({ ...image, width: 1280, height: 853 })).toBe(true)
    expect(isHeroWorthy({ ...image, width: 1536, height: 2048 })).toBe(false)
    expect(isHeroWorthy({ ...image, width: 1000, height: 1000 })).toBe(false)
    expect(isHeroWorthy({ ...image, width: 720, height: 480 })).toBe(false)
  })
})

describe("teaserText tag stripping", () => {
  it("leaves no complete tag in the text, however the markup is nested", () => {
    for (const html of [
      "<p>Hej <<b>script>alert(1)<</b>/script></p>",
      "<p>Hej <scr<b></b>ipt>x</p>",
      "<p>Hej <<script>script>x</p>",
    ]) {
      expect(teaserText(html, "Rubrik")).not.toMatch(/<[^>]*>/)
    }
  })
})

describe("teaserText", () => {
  it("takes the first paragraph as plain text", () => {
    const html =
      "<p>Denna vackra <strong>försommarkväll</strong> gick färden<br />mot Verum.</p><p>Nästa.</p>"
    expect(teaserText(html, "Skeingeborg")).toBe(
      "Denna vackra försommarkväll gick färden mot Verum."
    )
  })

  it("skips empty paragraphs and a paragraph holding an image", () => {
    const html = `<p></p><p> </p><p>${imported("a", 1000, 700)} Text bredvid bilden.</p><p>Första riktiga stycket.</p>`
    expect(teaserText(html, "Titel")).toBe("Första riktiga stycket.")
  })

  it("skips the caption the import wrote after an image", () => {
    const html = `${imported("a", 1000, 700)}<p>Skeingesjön. Bild av Lars-Erik.</p><p>Sedan gick vi vidare.</p>`
    expect(teaserText(html, "Titel")).toBe("Sedan gick vi vidare.")
    const wrapped = `<p>${imported("a", 1000, 700)}</p><p>Bildtext.</p><p>Brödtext.</p>`
    expect(teaserText(wrapped, "Titel")).toBe("Brödtext.")
  })

  it("skips a photo credit wherever it sits", () => {
    expect(teaserText("<p>Text och foto: Anna</p><p>Det var kallt.</p>", "Titel")).toBe(
      "Det var kallt."
    )
  })

  it("drops a first line that repeats the title, and skips a paragraph that is only the title", () => {
    const html = "<p><strong>Årsfest!</strong><br />Välkommen till årsfesten.</p>"
    expect(teaserText(html, "Årsfest")).toBe("Välkommen till årsfesten.")
    expect(teaserText("<p><strong>ÅRSFEST</strong></p><p>Mat och fika.</p>", "Årsfest")).toBe(
      "Mat och fika."
    )
  })

  it("leaves prose alone that merely starts with the title's words", () => {
    expect(teaserText("<p>Ekebacken 26 maj var en fin kväll.</p>", "Ekebacken 26 maj")).toBe(
      "Ekebacken 26 maj var en fin kväll."
    )
  })

  it("decodes entities and collapses no-break spaces", () => {
    expect(teaserText("<p>Gås &amp; and  i &lt;dag&gt;</p>", "Titel")).toBe("Gås & and i <dag>")
  })

  it("cuts at a word boundary with an ellipsis", () => {
    const long = `<p>${"ordet ".repeat(60)}</p>`
    const text = teaserText(long, "Titel", 40)
    expect(text.endsWith("ordet…")).toBe(true)
    expect(text.length).toBeLessThanOrEqual(41)
  })

  it("gives an empty string when there is nothing to say", () => {
    expect(teaserText("", "Titel")).toBe("")
    expect(teaserText(imported("a", 1000, 700), "Titel")).toBe("")
  })
})

describe("leadOpening", () => {
  const long = "ord ".repeat(100).trim()

  it("shows a short article whole, links kept, with nothing more to read", () => {
    const html = '<p>48 arter.</p><p>Se i <a href="/x">listan</a>.</p><p>Lycka till!</p>'
    expect(leadOpening(html, "Rallyt")).toEqual({
      paragraphs: ["48 arter.", 'Se i <a href="/x">listan</a>.', "Lycka till!"],
      more: false,
    })
  })

  it("stops at a whole paragraph when the budget runs out", () => {
    const { paragraphs, more } = leadOpening(`<p>${long}</p><p>${long}</p>`, "T", 500)
    expect(paragraphs).toHaveLength(1)
    expect(more).toBe(true)
  })

  it("cuts only a very long first paragraph", () => {
    const { paragraphs, more } = leadOpening(`<p>${long}${long}${long}</p>`, "T", 100)
    expect(paragraphs[0]?.length).toBeLessThan(210)
    expect(more).toBe(true)
  })

  it("says there's more when photos or a list follow", () => {
    const img = '<figure><img src="a.webp" width="1" height="1"></figure>'
    expect(leadOpening(`<p>Text.</p>${img}`, "T").more).toBe(false)
    expect(leadOpening(`<p>Text.</p>${img}${img}`, "T").more).toBe(true)
    expect(leadOpening("<p>Text.</p><ul><li>a</li></ul>", "T").more).toBe(true)
  })

  it("skips what the teaser skips", () => {
    const html = "<p>Rallyt<br>Första stycket.</p><p>Foto: Anna A.</p>"
    expect(leadOpening(html, "Rallyt").paragraphs).toEqual(["Första stycket."])
  })
})

describe("liftHero", () => {
  const wide = imported("wide", 2560, 1707, "Sävsparv")
  const tall = imported("tall", 1200, 1600, "Uggla")
  const cover: MediaImage = {
    storage_prefix: "2026/05/cover",
    format: "webp",
    widths: [480, 960],
    width: 1600,
    height: 1067,
    alt: "Omslag",
  }

  it("leads with the cover and leaves the body as written", () => {
    const body = `<p>Text</p>${wide}`
    const { hero, body: rest } = liftHero(cover, body)
    expect(hero?.alt).toBe("Omslag")
    expect(hero?.wide).toBe(true)
    expect(rest).toBe(body)
  })

  it("moves the list's photo out of its figure, caption and all", () => {
    const body = `<p>Före</p><figure>${wide}<figcaption>Foto: <em>Anna</em></figcaption></figure><p>Efter</p>`
    const { hero, body: rest } = liftHero(null, body)
    expect(hero?.src).toBe(url("wide", 960))
    expect(hero?.caption).toBe("Foto: <em>Anna</em>")
    expect(hero?.wide).toBe(true)
    expect(rest).toBe("<p>Före</p><p>Efter</p>")
  })

  it("lifts the selected figure when the same URL appears with different dimensions", () => {
    const first = `<figure>${imported("same", 480, 640)}<figcaption>Stående</figcaption></figure>`
    const second = `<figure>${imported("same", 1600, 900)}<figcaption>Liggande</figcaption></figure>`
    const result = liftHero(null, first + second)
    expect(result.hero).toMatchObject({ width: 1600, height: 900, caption: "Liggande" })
    expect(result.body).toBe(first)
  })

  it("keeps a linked lead photo with its figure caption", () => {
    const figure = `<figure><a href="${url("wide", 960)}">${wide}</a><figcaption>Foto: Anna</figcaption></figure>`
    const result = liftHero(null, `<p>Före</p>${figure}<p>Efter</p>`)
    expect(result.hero?.caption).toBe("Foto: Anna")
    expect(result.body).toBe("<p>Före</p><p>Efter</p>")
  })

  it("takes the paragraph that held only the photo", () => {
    const { hero, body } = liftHero(null, `<p>Före</p><p>${wide}<br /></p><p>Efter</p>`)
    expect(hero?.caption).toBeNull()
    expect(body).toBe("<p>Före</p><p>Efter</p>")
  })

  it("takes a link that held only the photo", () => {
    const { body } = liftHero(
      null,
      `<p><a href="https://example.org/x.jpg">${wide}</a></p><p>Efter</p>`
    )
    expect(body).toBe("<p>Efter</p>")
  })

  it("leaves text that shares the photo's paragraph", () => {
    const { body } = liftHero(null, `<p>Se här: ${wide}</p>`)
    expect(body).toBe("<p>Se här: </p>")
  })

  it("lifts a portrait too, at its own width", () => {
    const { hero } = liftHero(null, `<p>Text</p>${tall}`)
    expect(hero?.wide).toBe(false)
  })

  it("takes one photo out of a run and leaves the rest", () => {
    const { body } = liftHero(null, `${wide}${tall}`)
    expect(body).toBe(tall)
  })

  it("leaves a body without a usable photo alone", () => {
    const body = "<p>Bara text.</p>"
    expect(liftHero(null, body)).toEqual({ hero: null, body })
  })
})
