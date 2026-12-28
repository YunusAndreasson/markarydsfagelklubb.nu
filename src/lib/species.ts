import { type RarityLevel, rarityLevel } from "./rarity"
import { RESERVED_TOP_LEVEL_SLUGS, slugify } from "./slug"
import { capitalize } from "./text"

/**
 * The species the site has a page for (docs/design.md, "Arter"), joined from
 * two sources that share no key:
 *
 *   • **Artportalen** taxa, every bird ever reported in the kommun, by taxon
 *     id, with lower-case Swedish names ("kungsfiskare") and the newest
 *     taxonomy ("Astur gentilis");
 *   • the **app's** `public.species`, the club's own list with its rarity
 *     prefix and the larm, by its own id, capitalised ("Kungsfiskare"),
 *     sometimes on older taxonomy ("Accipiter gentilis").
 *
 * So they are matched on the scientific name first and the Swedish name
 * second. A species gets a page when Artportalen has seen it in the kommun or
 * a member has larmed it; the app's list of ~300 names alone doesn't make one.
 */

export type TaxonName = { id: number; name: string; sci: string }

export type AppSpecies = {
  id: number
  name: string
  sci: string
  rarity: number | null
  /** Larm the public can see (hidden ones aren't counted). */
  alertCount: number
  lastAlertAt: string | null
}

export type SpeciesRef = {
  slug: string
  /** Capitalised, as a heading writes it. */
  name: string
  sci: string
  taxonId: number | null
  appId: number | null
  /**
   * The club's prefix, or null for a bird only Artportalen knows: it isn't on
   * the club's list, and calling it "Allmän" could be badly wrong.
   */
  rarity: RarityLevel | null
  alertCount: number
  lastAlertAt: string | null
  /**
   * The slug Artportalen's own spelling gives, when the app names the bird
   * differently: links built from Artportalen alone (the home page's season
   * block) use it, and the page answers it with a 301 to {@link slug}.
   */
  altSlug: string | null
}

const normal = (text: string) => text.trim().toLocaleLowerCase("sv").replace(/\s+/g, " ")

/**
 * Every species with a page, in Swedish alphabetical order.
 *
 * The slug comes from the Swedish name. Slugs are decided in a fixed order —
 * Artportalen's taxa by id, then the app-only species by id — so the same
 * data always gives the same URLs, and a collision (none today) gets the id
 * appended rather than moving an existing page.
 */
/**
 * The app species an Artportalen taxon is, on the scientific name first and
 * the Swedish name second: the one matching rule for every join of the two.
 */
export function matchApp<T extends { name: string; sci: string }>(
  app: readonly T[]
): (taxon: { name: string; sci: string }) => T | undefined {
  const bySci = new Map<string, T>()
  const byName = new Map<string, T>()
  // Last, an app name for a form of the species: the app's "Tamduva" is
  // Columba livia domestica, and Artportalen counts its tamduva reports as
  // Columba livia, "klippduva". In the kommun those are all feral pigeons.
  const byForm = new Map<string, T>()
  for (const one of app) {
    const sci = normal(one.sci)
    const words = sci.split(" ")
    if (sci) bySci.set(sci, one)
    byName.set(normal(one.name), one)
    if (words.length > 2) byForm.set(words.slice(0, 2).join(" "), one)
  }
  return (taxon) => {
    const sci = normal(taxon.sci)
    return bySci.get(sci) ?? byName.get(normal(taxon.name)) ?? byForm.get(sci)
  }
}

export function buildSpecies(taxa: readonly TaxonName[], app: readonly AppSpecies[]): SpeciesRef[] {
  const match = matchApp(app)
  const matched = new Set<number>()

  const out: Omit<SpeciesRef, "slug" | "altSlug">[] = []
  const artportalenName = new Map<number, string>()
  for (const taxon of taxa.toSorted((a, b) => a.id - b.id)) {
    const candidate = match(taxon)
    // Give shared app data to one page. Other taxa still have their own reports
    // and need a page for links from the observation lists.
    const own = candidate && !matched.has(candidate.id) ? candidate : undefined
    if (own) matched.add(own.id)
    artportalenName.set(taxon.id, taxon.name)
    out.push({
      name: own ? own.name : capitalize(taxon.name),
      sci: taxon.sci,
      taxonId: taxon.id,
      appId: own?.id ?? null,
      rarity: own ? rarityLevel(own.rarity) : null,
      alertCount: own?.alertCount ?? 0,
      lastAlertAt: own?.lastAlertAt ?? null,
    })
  }
  for (const own of app.toSorted((a, b) => a.id - b.id)) {
    // "Övrigt (ej fågel)", the app's catch-all, is the one row with no
    // scientific name: not a bird, so no page.
    if (matched.has(own.id) || own.alertCount === 0 || own.sci.trim() === "") continue
    out.push({
      name: own.name,
      sci: own.sci,
      taxonId: null,
      appId: own.id,
      rarity: rarityLevel(own.rarity),
      alertCount: own.alertCount,
      lastAlertAt: own.lastAlertAt,
    })
  }

  const taken = new Set<string>()
  const withSlugs = out.map((one) => {
    const base = slugify(one.name)
    const id = one.taxonId ?? one.appId
    let slug = base !== "" && !RESERVED_TOP_LEVEL_SLUGS.has(base) ? base : `art-${id}`
    if (taken.has(slug)) {
      const withId = `${slug}-${id}`
      slug = withId
      for (let suffix = 2; taken.has(slug); suffix++) {
        slug = `${withId}-${suffix}`
      }
    }
    taken.add(slug)
    const own = one.taxonId === null ? null : slugify(artportalenName.get(one.taxonId) ?? "")
    return { ...one, slug, altSlug: own && own !== slug && own !== base ? own : null }
  })
  return withSlugs.sort((a, b) => a.name.localeCompare(b.name, "sv"))
}

export function findSpecies(slug: string, species: readonly SpeciesRef[]): SpeciesRef | null {
  return species.find((one) => one.slug === slug) ?? null
}

/** A species whose Artportalen spelling gives this slug, to redirect to its page. */
export function findBySpelling(slug: string, species: readonly SpeciesRef[]): SpeciesRef | null {
  return species.find((one) => one.altSlug === slug) ?? null
}

/** The species page for an app species id — a larm's link to its bird. */
export function speciesForApp(appId: number, species: readonly SpeciesRef[]): SpeciesRef | null {
  return species.find((one) => one.appId === appId) ?? null
}

/** The species page for a Swedish name, as Artportalen or the app writes it. */
export function speciesNamed(name: string, species: readonly SpeciesRef[]): SpeciesRef | null {
  const wanted = normal(name)
  return species.find((one) => normal(one.name) === wanted) ?? null
}

/**
 * Taxon id → slug, for linking many Artportalen rows at once (Årslistan's 150).
 * By id, not name: the two sources don't always spell a bird the same way.
 */
export function taxonSlugs(species: readonly SpeciesRef[]): Map<number, string> {
  const map = new Map<number, string>()
  for (const one of species) if (one.taxonId !== null) map.set(one.taxonId, one.slug)
  return map
}

export const speciesHref = (slug: string) => `/arter/${slug}`

/**
 * A link to a bird's page from its Swedish name alone, as Artportalen or the
 * app writes it, for pages that don't load the species list (the Obsar
 * registers, a larm). The page's slug is the slugified name; Artportalen's
 * spelling of a bird the app names differently is answered with a 301
 * (`altSlug`). Only a slug collision, none today, would miss.
 */
export const speciesLink = (name: string) => speciesHref(slugify(name))
