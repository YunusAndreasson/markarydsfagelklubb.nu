# Design: the public site

**Read [Linjalen](#linjalen-2026-11-17) first: it names the roles and components every
public page is built from.** [Besökare](#besökare-2026-11-17) is the two pages that
aren't Swedish, and the header's language line. [Spalterna](#spalterna-2026-11-17) adds the home page's
second grid, the trio, and makes the shared pieces follow their own width. Then [Kontaktark](#kontaktark-2026-11-14), [Lupen](#lupen-2026-11-14) and [Uppslaget](#uppslaget-2026-11-14), then
[Dagslistan](#dagslistan-2026-10-31) with its "Larmbandet" correction. Lupen is the
photos and motion between pages; Uppslaget sets the grid every page uses; Dagslistan overrides what it names below: the typeface, the tinted neutrals
and the header.

The design plan for mafk-web's public pages, written in step 3 with the
`frontend-design` process: plan, review against the brief, build, critique.
The admin area uses shadcn defaults and isn't covered here.

## Public site refinement (2026-12-20)

- Keep the field notebook grid and photo proportions. The display, title,
  section heading, ingress and section spacing now scale smoothly with viewport
  width. Public colour overrides keep the editor's theme independent.
- Use `MoreLink` for the way from a section to its full list or from the lead
  to its article. Keep ordinary links in prose and separate controls for folds.
  Article and programme rows share `dated-list` spacing and a rule between rows.
- Below 64rem each section name links directly to the section. A separate
  native disclosure opens its children. The current section starts expanded,
  other sections start collapsed, and visitors can open several. The menu
  scrolls within the space below the header. Switching navigation layouts closes
  the open panel.
- The alert rail scrolls independently on narrow screens. Its photo and title
  share hover feedback and the title remains the keyboard target. Keep the
  scrolling list usable without script and respect reduced motion.

## Brief

- **Subject:** Markaryds Fågelklubb, the bird club of Markaryds kommun in
  southwest Småland. Its WordPress tagline says it plainly: *"Om fågelskådning
  och naturliv i Markaryds kommun."*
- **Audience, in order:**
  1. members coming back to see what's new, on phones as often as desktops;
  2. locals curious about birds or the club.
- **Job:** show what's happening in the club. That's the latest articles today;
  larm (step 4) and the program (step 5) join the home page as they land.
- **Fixed:** Markaryd green and the neutral tokens, which the live app shares,
  and **Inter only** (decided 2026-09-19).

## What the club's world gives us

Everything the club publishes is anchored by **when and where**:

- the program: *"Lördag 21 februari – Ugglespaning"*;
- trip reports (*Referat*): *"Sträckräkning, Skararps ängar"*;
- the lokaler: Hammarsjön, Köphultasjö, Ekebacken.

A birder's field notebook works the same way: each entry is dated in the
margin, with the place first and then what was seen. The club's photographs are
members' own, of birds in the kommun. Species are written as a Swedish name,
sometimes with the scientific name, which is italic by convention.

## Besökare (2026-11-17)

One page in English and one in German for visitors, asked for as "single pages for
english and german according to best practice", relevant to "someone visiting as a
tourist or similar in Markaryd", reusing what the site has, "easy to find from top
menu". The rest of the site stays Swedish.

**Audience and job.** Someone in Markaryd who reads no Swedish: a tourist with
binoculars, a German family at a summer cottage. On a phone, most of them. The page
answers four questions in order: where can I watch birds, has anything turned up
lately, how do I report what I see, who are you.

**Where it is** (the user's choice of three):

```
md and up
                                                                    ◍ English   Deutsch
──────────────────────────────────────────────────────────────────────────────────────
( ◉ ) Markaryds Fågelklubb   Artiklar  Larm  Program  Obsar ⌄  Lokaler  Klubben ⌄  Sök  [Bli medlem]
──────────────────────────────────────────────────────────────────────────────────────

phone, Meny open
[ Bli medlem                    ]
◍ English    Deutsch
──────────────────────────────────
Artiklar
```

- **A strip above the bar from md**, right-aligned, Blyerts, 14 px, 32 px targets as
  the footer has from md, with a hairline under it. The bar has no room for two more
  words: about 40 px are free at 1024 and 24 at 360. **The bar itself is unchanged**:
  emblem, name, menu and Bli medlem stay on one centre line. Two other placements were
  tried and dropped the same day: the line flush on the bar (`pt-0`) left the emblem low
  and the current language's underline touching Bli medlem; a second tier in the bar's
  right column centred the emblem but pulled the menu off the name's line, which the
  user called "very unaligned". The header grows 33 px from md.
- **On a phone, the first row of Meny**, under "Bli medlem", at the menu's 44 px. A
  line above the bar there would cost 44 px on every page for every member.
- A globe, then each language **named in itself** with `lang` and `hreflang`. No flags
  (a flag is a country) and no redirect by `Accept-Language` or IP.
  `LanguageLinks.astro`.
- **It lists the languages you can switch to**, in one order: "English, Deutsch" on a
  Swedish page, "Svenska, Deutsch" on /en, "Svenska, English" on /de; Svenska is the
  home page. That is the Swedish convention ("In English" / "På svenska"), and it needs
  no mark for the current language, so the strip stays Blyerts and the bar's button is
  the header's one green. A first build marked "English" with the nav's green
  underline, right above "Bli medlem".

**Best practice, as built.**

- `/en` and `/de`, a language subdirectory each; both reserved slugs.
- `<html lang>` is the page's; the header and footer, still Swedish, carry `lang="sv"`
  (WCAG 3.1.2), and the skip link is in the page's language.
- The two pages name each other and themselves with `<link rel="alternate" hreflang>`,
  absolute and canonical (`SITE_ORIGIN`). No Swedish page has an equivalent, so none
  carries hreflang, and there is no `x-default`.
- `og:locale` is `en_GB` / `de_DE`, the other as `og:locale:alternate`. Both are in the
  sitemap.
- British English. German says **Sie**. Place names stay Swedish; the emblem bird is
  the White-throated Dipper / Wasseramsel with *Cinclus cinclus* in `type-latin`.

**The page** (`VisitorGuide.astro`, copy in `src/lib/visitor-guide.ts`):

```
Birdwatching in Markaryd
ingress: who we are, what this page is for,
"the rest of the site is in Swedish"
◍ Svenska   Deutsch                            (phone only: the strip is in Meny there)
[ the lokal map, the container's width ]
caption: green = alerted in the past two weeks
Where to watch birds         four sites, one translated line each, OpenStreetMap ↗
Recent bird alerts           date in the margin │ the lokal, newest first; All alerts
Report what you see          Artportalen (has English), the club's statistics
Out in nature                allemansrätten, nests, sanctuaries; Naturvårdsverket
The club                     the dipper photo, 1986, ~90 members, the programme
                             aside: Kontakt (sv, en, de), N bird species
```

- **The title stands alone**, as on every page without facts beside it. A "Language"
  note in the aside with two green links was built first and dropped: from md it
  repeated the strip, and its green, with the strip's underline and "Bli medlem" above
  it, stacked four green marks down the right and outweighed the title. On a phone the
  strip's switch follows the ingress instead, in the same Blyerts.
- **The map is the one loud thing**, as on /lokaler: "where" is what a visitor came to
  ask. Its tooltips show the place's name only; `visitorPins` drops the Swedish "Nyss:"
  species line.
- **Facts only from the club.** The four sites are the lokaler with a
  `locations.description` (2026-11-17: Altaböke sjö, Lokasjöområdet, Köphultasjön,
  Skararps ängar), translated and joined **by id**; a changed description wants a
  changed line in `RECOMMENDED_SITES`. The club's facts are the Klubben page's. The page
  **promises nothing about guests on excursions** (the user's choice) and says visitors
  may write in Swedish, English or German (the user's answer).
- **Live data only adds.** Without the larm read there is no map and no alert list,
  without KV no species count (Markarydslistan's all-time figure); the text stands.
- Every link into the Swedish site says `hreflang="sv"`, and the text says where a
  page is in Swedish. A link off the site tells a screen reader so.
- Reused: `PageHeader`, `Section`, `Aside`/`AsideNote`, `LokalMapFrame`,
  `SubpageList` (which gained an optional `action` per entry), `MarginDate`,
  `EmailLink`, and Klubben's dipper photo (`src/lib/dipper-photo.ts`).

**Not done, on purpose:** no footer link (the header has it), search stays Swedish, no
other pages translated. A German-speaking member should read the German before it
ships.

## Spalterna (2026-11-17)

The seventh pass, on the home page alone, asked for as "laid out perfectly, in an
intelligent and consistent way, using the libraries to their full extent", and then
"carefully consider the font hierarchy and the information architecture". Reviewed in
Gecko at 360, 768, 1024, 1280 and 1440 px.

**What was wrong.** Each section was right on its own; read top to bottom, the page
wasn't:

- **The right third came and went.** It was empty beside a lead without a wide photo
  (on the first screen), beside "Så här års" and beside "I backspegeln", and full beside
  the programme and Fynd. That is the lopsidedness the user has pointed out before.
- **The middle was one long stack.** Three nearly identical full-width register blocks,
  about 1,300 px at 1280, read as a data dump. Nothing said they were one subject, the
  kommun's records from Artportalen, as against the club's own news above them.
- **Near misses.** The tiles' third column started at 840 px and the aside line every
  other section uses at 856. A 16 px miss reads as a mistake.
- **Hierarchy and IA:**
  - a list's label ("Nya för året") was set exactly like the dates under it;
  - Fynd's 19 px sentence repeated its own first entry;
  - Artportalen was credited three times;
  - "Så här års" linked to Markarydslistan rather than to the rest of itself.
- **On a phone:** three full-width tiles came before rows of the same shape, and the
  page was 6,500 px long.

**The one memorable thing: the kommun's birds read as one row of time.** This year
(Fynd i kommunen), this season (Så här års) and earlier years around this date
(I backspegeln) stand side by side from `lg`, on the same three columns as the article
tiles, with the jubilee's forty years under them. The user chose the row on white
paper over a pale band (#EEF3F1) or keeping the stack. No new colour, typeface or
motion.

**One gutter, one more grid** (`global.css`):

- `--track-gap` (3rem) is the gutter between text and aside, and now between a trio's
  columns and a register's.
- **`trio`**: one column on a phone, three equal columns from `lg`.
  - At the container's full width they fall on the spread's own lines:
    3 × 21 + 2 × 3 = 69rem, and 7 + 38 + 3 = 48rem = 2 × 21 + 2 × 3. So the third
    column *is* the aside track: 88 / 472 / 856 / 1192 px at 1280, measured.
  - Narrower (1024–1150 px) the columns stay equal and the aside keeps its minimum,
    so they drift apart. That's accepted rather than bending `spread` on every page.
  - Fewer items span columns instead of changing them, so the lines hold whatever
    the data. The tiles and the bird row use it.

**Pieces that follow their own width** (container queries, the site's first): a piece
used in a full-width section, a half, a third of the row and on a phone asks its own
box, not the window.

- `SectionHeading`: the "Alla …" link stands beside the heading from 28rem of its own
  box, otherwise under it, as on a phone.
- `RegisterSet`: its lists sit side by side from 36rem.
- `Register`: two columns from 36rem and three from 56rem, since an entry needs about
  17rem. This changes the Obsar registers at 1024–1150 px from three columns to two,
  where three cramped the names onto two lines.

**The bird row** (`BirdRow.astro`):

- **Shape.** Each block is a `Section row`: from `lg` a subgrid of the row's three rows
  (heading, lists, footnote). The headings, the first entries and the footnotes line
  up whatever wraps; with three blocks they were measured equal to the pixel.
- **Missing blocks.** A block with nothing to show is left out and the first takes its
  columns. In late autumn, with "Så här års" empty, Fynd spans two columns with its
  lists side by side, and I backspegeln keeps the aside's line.
- **Balance.** Every list keeps four birds (Så här års's six on /obsar), so the columns
  are about as long as each other.
- **I backspegeln's label.** Its list has a label like the others: "Sällsynta arter
  10–24 nov" (`windowLabel`). It says the dates the footnote used to explain, and
  without it the column's first bird stood a line above the others'.
- **Source.** Artportalen is credited once, under the row (`SourceNote`). The
  footnotes keep only what is their own (`SEASON_NOTE`, `PAST_NOTE`).
- **Links.**
  - Fynd's lead sentence went. Its count is the heading's note ("153 arter i år").
  - Fynd's aside of three links (Årslistan, a month's finds, Ligan) went from the home
    page. It was the only aside in that half and pure navigation; "Allt om obsar", the
    header's Obsar panel and the phone menu reach them.
  - "Så här års" links to **Flyttfåglarnas år** (`/obsar#flytt`), the whole year
    behind it.

**The next story.** A lead with no picture of its own (no hero photo, no poster) gets
the newest article with a photo beside it from `lg`: a tile in the aside, h2, at the
tile's size (`arrangeArticles`, `HomeLead`). Every shape of the lead now pairs words
with a picture.

- **Below `lg`.** The same story is the first tile under Fler artiklar (`ArticleTiles
  besideLead`), so phones and tablets don't change. From `lg` that tile hides and a
  fourth takes its place.
- **Transition name.** Both copies carry the same view-transition name: only one is
  ever displayed, and an element that isn't rendered takes no part in a transition.
- **Hero leads.** A lead with a wide photo keeps Uppslaget's 7:5 spread.

**One way to write a date** (the user: "the date looks different for articles and
program, why not make things like this DRY?"). Nine components each formatted their own dates. The
programme had a big Alegreya day in ink, the lead "söndag / 8 november", the lists
"6 nov". Now `dateParts` (`stockholm-time.ts`)
decides the parts and `MarginDate` sets them in every margin, with two forms:

- **"page"** is the date of a page's own subject, spelled out: "söndag / 8 november /
  2026". The article page, the event page and the home page's lead use it, since the
  lead is that article.
- **"row"** is an entry in a list, short: "6 nov", with the year only when it isn't
  this one. Articles, larm, the programme, tiles, "Mer i" and lokaler use it.

A caller adds only what its reader needs: the programme its weekday and time, a larm
its time. The programme lost the one list-specific look it had, the big day number
and the ink date (Uppslaget's and Dagslistan's). "I dag" and "Pågår" stay ink, as a
status line under the date, and its rows now line up on the first baseline like every
other list's, with no offset. `type-day` is gone.

**On a phone** the tiles after the first take the dated list's row (`ArticleTile
compact`): title and opening on the left, a 7rem print on the right. A list row no
longer repeats a tile's photo (`arrangeArticles`). At 360 px the page is about
5,800 px long against 6,500 before, without dropping an article or a bird.

**The type ladder on the home page** (the rule: each rung differs from the one
under it):

| Rung | Role | Size | What |
|---|---|---|---|
| Peak | `type-display` | 40–60 | the lead's headline; the band's prints are the other peak |
| Section | `type-section` | 28 | every h2, including the band's and the jubilee's sentences |
| Entry | `type-item` | 21 | events, tiles, rows, species, the next story |
| Reading | ingress 19, body 16–17 | | the lead's excerpt and opening, excerpts |
| List label | `type-meta`, ink | 14/500 | "Nya för året", "Brukar komma nu", "Saknas i år" |
| Data | `type-label`, Blyerts | 14/500 | dates, categories, a species' notes |
| Small print | `type-caption` | 14/400 | footnotes, the source line |

- **A list's label is ink** (`RegisterGroup`, `YearWatch`). In Blyerts, at the size of
  the date column right under it, it read as that column's header instead of the
  list's name.
- **Outline:**
  - the h1 (hidden);
  - h2s for the band, the lead, the next story, the sections and the jubilee;
  - h3s for events, aside notes, tiles, rows and list labels.

**Information architecture.** Two chapters, shown by layout rather than new headings:

1. **The club's own:** larm, the lead and the next story, the programme, articles.
2. **The kommun's records from Artportalen:** the row, its source and the jubilee.

The order is the user's from 2026-11-15. Every section's one link leads to the rest of
that section.

**Libraries, where they earn it:**

- **Used:**
  - Tailwind 4's container queries;
  - CSS subgrid (`grid-rows-subgrid`, Chrome 117, above the floor; without it each
    column flows on its own);
  - `@utility` on the track tokens;
  - Astro components that make `index.astro` a list of sections, with the rules pure
    and tested in `front-page.ts`.
- **Not used, on purpose:**
  - React or Base UI islands: the page holds no state;
  - ECharts on the home page: the jubilee stays an SVG;
  - entrance or scroll animation: rejected in Lupen;
  - `:has()`: Firefox 121;
  - `text-box-trim`: not in Gecko.

**Considered and dropped:**

- the row on a pale band, which would be a third surface between two Gran ones;
- the programme beside a photo-less lead (Tidskriften's rail, which Uppslaget reversed);
- aligning the tiles' excerpts with subgrid, which leaves gaps under one-line titles,
  while photos, dates and titles already line up;
- moving the hero lead onto the trio's lines, where its headline would get 14–21rem.

## Linjalen (2026-11-17)

The sixth pass, asked for as a consistency review: every page balanced, a clear
hierarchy, fonts and colours used for what they mean, and DRY. Reviewed in Gecko at
1280 and 360 px, page by page, with two code audits.

**What was wrong was drift, not design.** Every page looked right on its own and was
built by hand, so the same role existed in many slightly different copies:

- 18 page headers, with title–ingress gaps of 3, 4 or 5 units;
- gaps between sections of 2, 2.5, 3, 3.5, 4 and 6rem;
- six hand-tuned offsets (`md:pt-[0.125rem]` … `pt-[1.15rem]`) to put a date level
  with a title;
- an aside fact at 16 px on one page and 18 on the next;
- four caption styles;
- scientific names in Inter on title pages and Alegreya in registers.

Read together, that is what looked "not quite balanced".

**The principle: one name per role, one place per rule.** A page says *what* a thing
is; a utility or a component decides how it looks. No new colour, typeface or motion.

**Type roles** (`global.css`, beside `type-display` … `type-meta`):

| Role | Is | For |
|---|---|---|
| `type-label` | `type-meta` in Blyerts | dates, a note's label, a count, the crumb, a row's place and observer |
| `type-fact` | Inter 1.125rem / 1.5 / 400 | what an aside note states: a place, a day, whom to call, a price |
| `type-caption` | 0.875rem / 1.45 / 400, Blyerts | under a photo, a footnote, a source line; also `.content figcaption` |
| `type-latin` | Alegreya italic, the face only | a scientific name, at the size of the role it sits in |
| `type-item-aside` | `type-item` a step down | an entry's title in the aside ("Mer i …") |

A chart's caption stays body size: it carries the finding.

**Link roles**, the three kinds of "Colour" as utilities:

- `link`: in a sentence, at the sentence's weight.
- `action-link`: an action or a destination standing alone; a 44 px target, weight
  500, as wide as its words.
- `title-link`: an ink title with a green underline on hover.
- `nav-link`: navigation in Blyerts; the current page is ink with a 2 px green
  underline. The menu, tabs and year strips use it.

**Rhythm.**

- `page-stack` spaces a page's sections: 3rem, 4.5rem from md. Every page uses it,
  the home page included; the home page had its own 4/6rem.
- The page's header marks itself (`data-page-header`) and sits closer to what
  follows: 2rem, 2.5rem from md.
- Within a section the heading sits 1.5rem above its content, so a group heading is
  always at least twice as close to its own entries as to the group above it. The
  programme's months used to float midway between two months.

**The first baseline.** `margined` rows align on their first baseline, so a 14 px
date in the margin lines up with the 21 px title beside it, or a margin label with
body text, in either face and with no offset. A photo in such a row takes
`self-start`. ~~The programme keeps its big day number and its own offset, the one
row that opts out (`items-start`).~~ Since Spalterna the programme's date is a
`MarginDate` like every list's, and no row opts out.

**The pieces** (`src/components/site/`):

- **`PageHeader`** heads every public page but the home page; it replaced
  `ObsarHeader`. It holds:
  - crumbs, the title, and an optional note in the title ("3 ex.");
  - the scientific name and the ingress;
  - an `after` slot for tabs, a year strip or the search field;
  - an `aside` slot, level with the title rather than the crumb.

  `wide` starts it at the margin's edge; `hang` gives the aside no height from lg
  (the programme).
- **`Section`**: a heading (`SectionHeading`) and its content. It replaced
  `HomeSection` and `ObsarSection`.
  - `stack` sits at the text's edge. It takes `wide`, `nested`, `measure`, and
    `dated` for rows that use the margin, where only the heading moves to the text's
    edge.
  - `spread` makes the section a spread whose children choose their tracks.
- **`SectionHeading`** has a `lead` slot for the short muted line under a heading
  and a `note` beside it. On a phone its "Alla …" link always sits under the heading.
- **Small pieces:**
  - `Crumbs`;
  - `MarginDate`, the date in the margin, on one line on a phone;
  - `LarmTitle`: species, count, chip, rarity word;
  - `RarityNote`;
  - `Print`, the 3:2 list photo with its transition name;
  - `SubpageList`, title and description (Klubben, a page's subpages, search hits,
    the Obsar hub);
  - `EmptyNote` and `Pager`;
  - `Disclosure`, used by LarmFold, TableTwin and the year strip's "Alla år";
  - `SearchForm` and `MapBox`;
  - since Spalterna: `ArticleTile` (one tile, in the row or beside the lead),
    `HomeLead`, `BirdRow`, and `Section row` with its `foot` slot.
- **`AsideNote`** sets its content as a `fact` (`type-fact`) unless it is a `note`
  (a sentence with a link, the store badges, a list).

**Visible changes**, besides the rhythm:

- **The larm log keeps one left edge.** A larm with a photo had the print first and
  the species beside it, so the names zigzagged between two edges down the log. Now
  time, species, place and observer always start at the margin's and text's edges, and
  the print (15rem) sits at the end of the text track beside its caption (the user's
  choice). The print links to the larm, as an article's does.
- **Article rows keep one rhythm.** The print is 8rem, about as tall as a title and
  two lines of excerpt, so a row with a photo is no taller than one without. It was
  12rem, half as tall again as the text beside it.
- **The aside's "Mer i …" keeps one edge.** An article without a photo leaves the
  print's place empty; its title used to start at the aside's edge.
- **Green leaves the charts' data** (the user's choice).
  - Ordinary marks are a mid tint of Gran (`ink.tint`), and the one pointed out is
    full ink (`ink.mark`).
  - That covers this week on a species page, this year's arrival, and today and this
    year's arrivals in Flyttfåglarnas år, ringed in white to hold on the darkest
    cells.
  - Green is the pointer's only. The lokal map's green pins stay: they are controls.
- **The Obsar hub's two Gran cards became a plain list** (the user's choice), the
  same as Klubben's "Mer om klubben". They were the only boxes on the public site and
  diluted the jubilee band as the one Gran figure on the page.
- **Smaller fixes:**
  - "Idag"/"Pågår" in ink, not green.
  - LokalPoints and the flight tables' species are ink titles, not green links.
  - Scientific names in Alegreya italic everywhere.
  - The /40-ar header no longer leaves an empty element, which made a phantom 4rem
    gap under the band.
  - Lokal's crumb no longer repeats the page, and the Obsar crumb is the site's
    crumb.
  - "Här hittar du" outranks its entries.
  - Register notes are `type-label`, one 14 px weight as Hierarki asked.
  - The steps on Bli medlem are body text, not 18 px.

**DRY in `src/lib`:**

- `capitalize` and `rapporter` (`text.ts`).
- `monthTitle` (`event-month.ts`).
- `yearUnlessThis` and `listYear` (`stockholm-time.ts`), replacing six copies of "the
  year unless it is this one".
- `takenTransitionNames` and `SEARCH_SHORTCUTS`.
- Three helpers called `dayMonth` meant different things; they are now
  `dayOfYearLabel`, `longDay` and private formatters. The chart axis's `dayLabel` is
  `dayIndexLabel`.
- `--track-margin` and `--track-text` hold 7rem and 38rem; the grid utilities,
  `content.css` and the photo viewer read them.

**Left as they are, on purpose:**

- `MarginGroup`'s Alegreya labels, which sit beside their entries, not over them.
- The green shortcut links on /sok and /obsar: there they are destinations on a page,
  while the header's panel is navigation.
- The header's wordmark, the footer's small print and the form controls' sizes.

## Kontaktark (2026-11-14)

A small pass on rows that didn't line up.

- **A contact sheet lays out two to a row, with each photo's width set by its
  shape.** `withGalleries` (lib/article-body.ts) pairs the photos into
  `.gallery-row`s and gives each `.gallery-cell` its `--ratio` (width over height,
  from the `<img>`'s own attributes, held to 1:2…5:2). From 40rem a row is a flex
  row, and each cell grows by its ratio. Both photos in a row then come out the
  same height, and their captions start on one line. Nothing is cropped, which
  the earlier two-column grid already promised. The grid put a portrait beside a
  landscape at the same width, so one stood twice as tall as its neighbour and
  the captions sat at different heights. A last photo alone keeps half the
  column. On a phone it's one column, as before. `:only-child` rather than
  `:has()`, which Firefox only has from 121, above the browser floor.
- **The programme's notes hang beside the months** (`/kalender`, from lg). The
  aside sat in the header and made it as tall as the notes, which left a gap of
  about 150 px between the ingress and the first month. It now has zero height
  there and overflows into the aside track, which the months never use. This
  applies only when there are months to hang beside.
- ~~**On a phone, a programme date's month and time are stacked**~~ (since Spalterna
  the programme's date is one line above the title on a phone, as every list's is), always: in
  the 4.25rem margin "nov 18:30" wrapped but "jan 08:00" didn't, so two
  entries read differently. From md they share a line again.
- **A lead without a hero photo still shows its photo.** If the lead's first
  image is too narrow or too tall for the 3:2 spread (a poster, a portrait),
  it now sits whole in the aside track beside the headline. From sm it's at most
  16rem wide, and on a phone 60% wide after the text. Before, it was dropped,
  and a post that was only a poster led with a bare title. The type-only lead
  also gets the spread it was drawn on: `flex` had beaten `spread` on the same
  element. From md its category stands over the headline, because
  "Föreningsaktuellt" is wider than the 7rem margin and Gecko won't hyphenate it
  there.
- **`focus-strong` replaces shadcn's ring rather than adding to it.** The search
  field showed its green border, the 30% halo and the 2 px outline: three
  lines. The utility now clears the box-shadow, and the outline stands in for
  the halo.

## Lupen (2026-11-14)

The fifth pass. The user asked for a senior UI/UX review using modern platform features and
libraries, chose **small, earned islands** over both "native only" and an open budget, and
scoped it to **navigation feel** and **photos and articles**. Search and sharing were left out.

**What was wrong:** the members' photos are the club's best content and nothing could be done
with them. 222 of 354 articles carry photos (29 of them four or more), a larm has one, and on
a phone seeing the bird meant pinching the whole page. Only 10 articles have a cover, so an
article opened on text even when its tile in the list was a photo, and that photo turned up
somewhere further down. Every page change was a hard cut.

**The one memorable thing: the photo carries through.** The photo you tap in a list is the
photo the article opens with, it moves there, and from there it opens as a print you can zoom
into. No new colour, typeface or decoration, and no motion the reader didn't ask for.

- **The hero is the list's photo** (`liftHero` in `lib/teaser.ts`). The cover when there is
  one; otherwise the photo `pickTeaserImage` already chose for the lists, moved out of the
  body with its caption (its figure, or the bare image and a paragraph that held nothing
  else). A landscape photo that is hero-worthy spans margin and text as a cover does; any other
  stands in the text track at its own width, at most 75% of the screen's height, so a portrait
  never spans the spread. The caption sits at the text's edge. This reverses Uppslaget's
  "lift the body's first photo" rejection: that looked only at photos *opening* the body; this
  lifts the one the reader has already seen, wherever it is.
- **Lupen, the photo viewer** (`PhotoViewer.astro`, PhotoSwipe 5). Every site photo in a body
  is rendered as a link to its largest file (`linkPhotos` in `lib/article-body.ts`), so it
  opens without JS too, by tap or keyboard. With JS, the links in one `[data-photos]` block are
  one sequence in the viewer: pinch or double-tap to zoom, swipe between photos, swipe down or
  Esc to close, the figure's caption (or the photo's alt) under it, "3 av 14". The ink
  background is Bläck. PhotoSwipe was chosen because a hand-built `<dialog>` can't zoom, and
  zooming to the bird is the point; its lightbox is about 5 KB, and the viewer is imported on
  the first tap. The only sign that a photo opens is a zoom cursor: no icon, no hover effect.
  It runs on articles, pages, events, Klubben and a larm's photo (`Body.astro` renders a
  stored body with it).
- **Between pages** (CSS only, `global.css` "Motion"): cross-document view transitions, a
  180 ms crossfade under a header that holds still (`view-transition-name: site-header`), and
  a named photo that moves from a list to its own page (`lib/view-transition.ts`: articles and
  larm, one name per id per page, since a duplicate name cancels the whole transition).
  **Gecko has no cross-document view transitions yet**, so Zen navigates exactly as before;
  the motion is seen in Chromium and Safari 18.2+.
- **Speculation rules** (`base.astro`): a page is fetched ahead on a hover of about 200 ms and
  rendered ahead on the press. Chromium only. The admin, the API, larm photos, the feeds and
  search are left out, and so are the photo links (files, not pages).
- **What opens, opens:** the phone menu, the larm folds and the year strip grow open
  (`::details-content` with `interpolate-size`), and the header's panels fade in 4 px
  (`@starting-style`). A global reduced-motion rule stops every animation and transition,
  including tw-animate-css's.

**Considered and dropped:** Astro's `<ClientRouter />` (ships a router, and the header's
script would have to survive soft navigations) and Astro's `prefetch` (ships a script for
what speculation rules do natively); scroll-driven reveals and section entrances (motion
nobody asked for); a hand-built `<dialog>` viewer (no zoom).

## Uppslaget (2026-11-14)

The fourth pass, asked for as a senior UI/UX review "with full freedom to make major
changes". In the interview the user chose to **keep the identity** (Alegreya and Inter,
white paper, Gran, green only for action, the date margin) and to cover the **whole
public site**. Admin is untouched.

**What was wrong was one thing, not a list.** Every page but the home page sat in a 7rem
margin and a 38rem measure inside a 64rem container, so the right third of the desktop
was blank paper, and the facts a reader acts on were buried in prose or missing: an
event's place, last sign-up day and phone number; Klubben's fee; a larm's when and where.
The layout was also hand-written per page (`7rem` about 80 times in 28 files).

**The one memorable thing: the open notebook.** A birder's notebook has a margin for
when, the page for what happened, and notes in the outer margin: where, whom to call,
what to bring. Every page now has that outer margin, the **aside**: short facts about
*this* page, set in type with no box, sticky beside the text from `lg`, and empty when
there's nothing to say.

**The grid** (`global.css`, `spread` and the `in-*` placement utilities on named lines):

| | margin | text | gap | aside |
|---|---|---|---|---|
| phone | one track; everything stacks in reading order | | | |
| `md` | 7rem | ≤38rem | | (notes flow in the text track) |
| `lg` | 7rem | ≤38rem, gives way first | 3rem | ≥14rem, the rest |

- `in-wide` is margin + text, `in-full` all of it. `margined` is a row with a date in
  the margin (events, plain larm rows, Klubben's sections). `at-text` starts a block at
  the text's edge outside a spread; `measure` is the 38rem reading measure.
- The container went from 64rem to **72rem** (`max-w-page`), which gives the aside about
  21rem at 1280 px without touching the measure.
- `Aside.astro` comes **first in its section below `lg`**, so on a phone the facts
  follow the title, before the body; `first={false}` keeps it after the text when it's
  "more" rather than facts (an article's related list). `AsideNote.astro` is one note:
  a meta-size label as a heading, then what it says.
- **One left edge per page (2026-11-17).** A page whose margin holds dates or labels
  (the larm log, the programme, articles, Klubben, Bli medlem, Årslistan,
  Markarydslistan, Senaste fynden, a lokal) starts its title at the text's edge, in line
  with the text beside those labels. A page with **nothing in the margin** starts
  everything at the margin's edge, in line with the logo: title, crumb, ingress, section
  headings, figures and the source note. Those are a species page, a larm's page,
  /lokaler, /obsar, Ligan and 40 år (`wide` on `PageHeader`, `Section`,
  `ObsarPair` and `SourceNote`). Before this, those
  pages either left the margin empty, so they read as a narrow page inside the page, or
  set the title at one edge and the sections at the other.

**Page by page:**

- **Home:** the lead as a spread from `lg`: the photo at 3:2 on the left (no more 3:1
  crop through the bird) and the headline and opening beside it, above the fold at
  1280×900. **Närmast i programmet** is a section of its own instead of three lines in a
  rail, with "Programmet i din kalender" and the store badges in its aside. Then Fynd,
  Fler artiklar and the jubilee band, as before.
- **Programme** (reversed in Spalterna, at the user's question: the programme's date is
  a `MarginDate` like the articles'): the day of the month is set large in Alegreya, weekday above and month
  and time below: a calendar page's own device, used here only because this content is
  dates. On a phone the date keeps a narrow column so the eye runs down the days.
- **Event:** the aside is the fact sheet: Plats, Anmälan (last day, or that it closed),
  Anmäl dig till (name and the number as a full-size `tel:` target). On a phone it comes
  between the date and the text, where a member in a car park looks for the number.
- **Article:** "Mer i <kategori>" moved from tiles at the foot into the aside: three
  articles, a 5.5rem print and the title each, beside the cover and the text, after the
  text on a phone.
- **Larm log:** a larm with a photo is a **captioned print**: from `md` the photo in the
  text track beside species, place and observer. They used to sit at opposite edges
  of 145 px rows. Since Linjalen the caption comes first and the print after it, so
  the species keep one edge. The store badges are in the header's aside.
- **Larm:** the photo across margin and text; När, Prefix, Plats with its map, and
  Rapporterat av in the aside beside it. On a phone the photo comes first (since
  2026-11-14): it is why a reader opened the larm, and stacking the facts and the
  map above it pushed it two screens down.
- **Lokal:** a map with the club's places spans the whole spread (21:9 from `lg`). The
  aside sums up "Larm på lokalen" and "Inom tre kilometer", with links down to the lists,
  from `lg` only, since narrower the lists follow anyway.
- **Klubben:** the membership note (fees, Cinclus, "Så blir du medlem" as the page's one
  button) sticks beside the text: "newcomers first", put into the layout. **Bli medlem:**
  whom to ask, in the aside beside the steps.
- **Lists:** article thumbnails line up on the aside track from `lg`.
- **Everything else** (Obsar, sök, lokaler, the errors and the legal pages) moved onto
  the utilities, with no visible change intended.

**Review against the defaults.** "A sidebar" is the template. So the aside holds only facts
about its own page, never "Populärt" or widgets; the home page has no global aside; and
there's no box, border or tint. The big day number risked the "big number, small label"
tell, so it's used only on the programme. No new colour, motion or typeface.

**Considered and dropped:** lifting a body's first photo into an article hero (Tidskriften's
"left for later"). Only one of the newest 40 bodies opens with a photo, so it would almost
never apply. (Lupen lifts the list's photo instead, wherever it sits.) The archive years beside the article list: the thumbnails already use that
track.

**Content for the editor:** Säsongsavslutning's body gives the contact number as
070-6224503 and the event's field as 0706-224503. One of them is wrong.

## Dagslistan (2026-10-31)

The third pass, asked for as "significantly improve this website", with free
hands, validated against the WordPress site. Two things were wrong: the site
could have belonged to any association (white, Inter, grey small print, where the
old site at least had the dipper by the stream), and it answered "what is
happening now?" badly. On the Saturday of Smålandsrallyt a 13-day-old article led
and the larm rail had vanished.

**The one memorable thing:** the home page opens with the day's species as a run
of text on a spruce band, the way a birder writes up a day. Each name links to its
larm and the notable ones are yellow (`Dagslistan.astro`, `buildDayList` in
`front-page.ts`). Everything else stays quiet. A big "40 arter" with a small label
was considered and rejected: the names are the content. The sentence says
"larmat" because the count doesn't include Artportalen. The newest article still
leads under it (the 2026-10-28 decision stands).

- **Type:** Alegreya (variable, self-hosted, Latin subset 43 KB) for headings,
  titles and species, with its italic for scientific names; bookish and alive, and
  its numerals are set lining. **Inter stays** for running text, dates and
  controls, which keeps the site beside the app. Alegreya's small x-height is why
  `type-item` is 21 px against Inter's 18.
- **Colour:** Markaryd green is unchanged and shared with the app. New: **Gran**
  `#14302A` (the band, the footer), **Reflex** `#F2C230` (the yellow in the stream
  under the old site's dipper; status on Gran only, 8.4:1, never text on white),
  **Is** `#EEF3F1` (replaces neutral grey), **Bläck** `#17201D`, **Blyerts**
  `#53605B` (6.6:1 on white, 5.9:1 on Is). `surface-gran` remaps the tokens on a
  dark band, so children keep their semantic classes.
- **Header:** 72 px instead of 128; the tagline moved to the footer, and "Sök" joined
  the menu. The band sits inside `main`, so the skip link lands on it.

**What else changed, each for a reason seen on the page:**

- **Larm sort on `observed_at`**, the time they print. On `sent_at` the log read
  14:33, 08:30, 13:30. `/larm` groups by day under "I dag", "I går", "Fredag 30
  oktober", with only the clock in the margin.
- **The rail reaches back past photo-less larm** (the home page reads 200, not 12),
  so it no longer vanishes on the busiest days. An article repeating the lead's photo
  loses it (`withoutPhoto`).
- **Program** (Spalterna: the date is Blyerts like every list's; only "I dag" and
  "Pågår" stay ink): the date is in ink, the one list where it is what you scan for, with
  "I dag" or "Pågår" under it (`event-status.ts`). `contact_name`, `contact_phone`
  and `signup_deadline` carry what the club's sign-ups always were, a person, a number and
  a last day. A closed sign-up drops "Anmäl dig". A multi-day event stays in the
  programme through its last day.
- **Sök** (`/sok`, plain GET form, no script): a generated `tsvector` on `articles`
  and `pages`, or the query anywhere in the title, since the Swedish stemmer can't
  find "uggla" in "sparvuggla" (`lib/search.ts`). Lokaler match by name in memory.
  Lokaler and pages first, because they are few and someone typing them wants that
  page.
- **Arkiv** (`/artiklar/ar/<år>`), the year strip at the foot of `/artiklar`; old
  `/2024/05/` URLs 301 there.
- **Obsar** has its own route: **Rapportera** first as the page's one band, then the
  kommun's links with a line each, then the neighbouring landskap as plain links
  (`lib/obsar.ts`).
- **Lokaler:** "Larm de senaste två veckorna" first, then the register in columns, about
  a thousand pixels shorter. An active pin is larger as well as green, the icon's hit
  area is 24 px, and Leaflet's links are out of the tab order inside the `aria-hidden` map.
- **Articles:** a cover takes the margin's width too. Two or more photos in a row become
  a two-column sheet at render (`withGalleries`), whole rather than cropped; the
  stored body and the editor are untouched.
- **Klubben** opens with the dipper, Lars-Erik Andréasson's photo from the article
  "Strömstarens ankomst", credited under it.
- **Errors:** a failed read answers 500, which Astro serves as the prerendered
  `500.astro` with the site's header, instead of a line of plain text. The 404 has a
  search box. Reading "503" in old notes: public pages don't send it any more.

**Larmbandet, the correction (same evening).** Running every species name at display
size was the wrong call, and the user caught it twice: "alldeles för många larm", "nu
har vi det dubbelt". Forty names are noise, they filled the first screen, the programme
appeared twice, and six yellow links competed. The band is now one sentence ("Larmat i
dag: 40 arter, bland dem mandarinand."), one "Alla larm" and five photos with species
and time (`LarmBand.astro`). It is the page's **only** block of larm. Every species
stays on `/larm`, and today's event is marked in "Närmast i programmet", not repeated.
The lead photo went to 3:1 so its headline reaches the first screen at 1280×900.

**The lead shows the article's own opening** (the user: the first page looked empty when
there was more to show). Whole paragraphs up to about 600 characters, links kept
(`leadOpening`), so a short report reads in full on the home page. "Läs hela artikeln"
appears only when there is more: this reverses "no Läs mer" for that one case, because a
headline alone doesn't say the text stopped.

**It has to hold on a quiet day too** (the user's note: some days there will be one larm
or very few). Up to three species the sentence names them all ("Larmat i dag:
kungsfiskare."), because "1 art" says less than the bird's name. With nothing
today it says when the last one was ("Senast larmat i går: …", "Senast larmat 3 juli:
…") and never claims there were none, since "Övrigt (ej fågel)" isn't counted.
Since 2026-11-14 today takes the same shape ("Larmat i dag: …"); the first wording,
"I dag har medlemmarna larmat …", read stiffly to the user. Photos
older than a month stay off the band (`latestPrints`): a dated bird from months back
makes the page look abandoned. One or two prints stand beside the sentence; none, and the
band is the sentence alone, 108 px. With no larm at all there is no band.
 Where
this section's opening paragraphs describe the run of names, this replaces them.

**Hämta appen** (same evening, the user's call, reversing "not the stores' badges"
under Larm): the stores' official Swedish badges, 40 px tall and unaltered
(`AppLinks.astro`). In the footer of every page, in the rail beside the home page's
lead, and under the intro on `/larm`. Not in the band, which is about the birds.

**The hierarchy, reviewed page by page (same evening).** Each page has one reading order:

1. **Peak:** the band on the home page, then the lead. The lead's display size came down
   from 76 to 60 px and the page title from 54 to 48, because two things can't both be
   the loudest.
2. **Section:** `type-section`, 28 px. **Its heading starts where its content starts:** at
   the container's edge over full-width tiles or prints, at the 7rem column over text.
3. **Entry:** `type-item`, 21 px Alegreya. **Fact:** 16 px Inter. **Meta:** 14 px Inter.
4. **Utility beside the lead:** the programme and the store badges share the rail, in
   body-size type under meta labels. They used to float alone in the page's own flow,
   where black badges outweighed the article above them.

Also: a `crumb`'s 44 px target no longer pushes its line apart; "I dag" and "Pågår" look
the same wherever they appear; prices are Inter, since tabular figures turned Alegreya's
old-style; neighbours in a list don't repeat a photo; every search field is the same field.

**Last pass, on the phone pages (same evening).** A lokal shows its newest six larm and
folds the rest (`LarmFold.astro`, shared with `/larm`), since Reningsdammarna ran to 5,700
px; "På lokalen" is still whole, one tap away. "I närheten" is one line per larm. The full
register drops its tallies on a phone. Phone numbers in stored bodies become `tel:` links
at render (`linkPhones`), because the club's sign-ups run on them. Tiles never repeat a
photo, or show the article's own. Filled buttons and search fields get the same 2 px focus
outline as links (`focus-strong`).

**Platser på lokalen (same evening).** The old Lokalrapporter's Google My Maps became the
site's own data: 51 places on eight lokaler in `lokal_points`, a table the app doesn't read,
edited at `/admin/lokalplatser`. Not embedded: Google's frame would load a third party on
each visit, trap scrolling on a phone, and hide the tips inside a popup. The hierarchy is
**Fågellokaler → lokal → plats**, with no third kind of page. A lokal page reads: where it
is (map with numbered pins), "Bra att veta" (how to get there, where to park, where we
meet), "Platser på lokalen", then larm. The number sits in the margin, as dates and letters
do, and is the same mark as the pin, since a phone has no hover. A place that is a lokal
itself links there, and that lokal gets the parent in its breadcrumb and the club's note as
its ingress. What this costs is Google's satellite view. The Lokasjöområdet map no longer
exports (404), so that lokal has no places. Tånnerydsdammen is not one of the app's lokaler,
so its places are on Jacobssons udde.

**Stora dagar** (same day, the user's note: "alldeles för många larm"). On a rally day
the log ran to four pages and the band pushed the lead down. A busy day now
discloses in steps, with no script, and an ordinary day looks as before:

1. **Home:** Larmbandet above, whose size doesn't change with the day. The rail reaches
   back past photo-less larm (`latestPrints`), and the sentence names the notable birds
   so a photo-less rarity isn't hidden.
2. **`/larm`, a day:** up to eight larm show in full. Above that, six stay: notable
   birds, then photos, then the newest, in the log's order, under a line such as "48
   larm om 40 arter". The rest fold into one-line rows, each marked "Foto" if it has one
   (`digestDay`).
3. **`/larm`, paging** is by whole days, at most four (`pageOfDays`), so a summary
   never covers half a day.

**Rejected on review:** cream and terracotta (the common default; the site keeps
white and the cool tones of water), and any motion on load. A dark band with one
bright accent is close to another default, so Gran is plainly green and the yellow
only ever means status.

## Direction: *fältdagboken*

The site reads as the club's shared field notebook.

- **Dates live in a margin.** On lists and articles, the date sits in its own
  narrow column to the left of the text. It's the first thing a member scans
  for, so the layout itself carries it: tabular numerals, the weekday in full
  where it matters ("lördag 19 september"), as the club writes it.
- **One bold thing:** the lead story on the home page. The newest article is set
  at display size in Inter's display cut, with its photo full-bleed on a phone.
  ~~Everything after it is quiet.~~ Since 2026-10-24 the members' photos carry
  the rest of the page too; see [Tidskriften](#tidskriften-2026-10-24).
- **Quiet everywhere else:** one left-aligned reading column, no cards, no
  decoration, and colour only where something can be clicked. (Still true of
  cards, decoration and colour; the home page and the lists now use the full
  container for photos.)
- **Photos are the members' own work,** shown large, uncropped where the
  layout allows (never a forced square), and always with alt text.

## Startsidan (2026-11-14)

*Since [Spalterna](#spalterna-2026-11-17) the three bird sections are one row, Fynd has
no lead sentence or aside, and "Så här års" links to Flyttfåglarnas år. The order below
stands.*

A second pass on the home page alone, asked for as "perfectly consistent and modern".
Every section was built its own way: the programme's heading sat on the text track with
its link stranded mid-page, Fynd i kommunen and Fler artiklar started at the container's
edge with their links at the far right, Fynd was three equal columns ignoring the grid,
the gaps between sections were 80 px in one place and 96 in the others, and a date read
"11 sep.", "nov." or "11 nov" depending on the section.

**One rule for every section** (`HomeSection.astro`, since Linjalen `Section layout="spread" wide`):

- the heading starts at the container's left edge, where the section's content starts
  (a register's dates, the article tiles, the year's figures), and its one "all of it"
  link sits at the far edge. Until 2026-11-15 it sat on the text track, 7rem in, over
  content that started at the edge: the user found every section lopsided;
- text goes on the text track with dates in the margin; next steps (subscribe, the app,
  Obsar's lists) go in the aside; only pictures (the lead photo, the article tiles, the
  jubilee chart) take the full width;
- 96 px between sections from `md`, 64 on a phone, set by the component, never the page.
  (Linjalen: 72 and 48, the site's one rhythm, set by `page-stack`.)

**The order** (2026-11-15): the larm band, the lead article, the programme, then *Fler
artiklar*, so the club's own news stays together; then the kommun's birds in time order:
*Fynd i kommunen* (this year), *Så här års* (this season), *I backspegeln* (earlier years
around this date), and the jubilee band's forty years to close. Until then *Fler artiklar*
sat between the bird sections and the jubilee band, cutting the thread.

**The three bird sections share one shape** (`RegisterSet` + `RegisterGroup`): a lead
sentence only when it says something the lists don't (Fynd's year in one sentence;
Så här års's and I backspegeln's would only name the birds below, so they have none),
two labelled lists side by side, four birds each (I backspegeln: one list of eight in two
columns), and a note at the foot on where the numbers come from. A name that starts its line takes a capital ("Prutgås"), even from
Artportalen's lower-case list; after a count it stays a phrase ("8 sidensvans", `Entry`).

**Fynd i kommunen** follows it: the year in one sentence, *Nya för året* beside
*Senaste fynden*, the year's reports and observers at the foot, and Årslistan, the
month's sightings and Ligan in the aside. A register entry's date column is 4.25rem, the programme's, so
titles line up from section to section on a phone. The list under the article tiles is
four long; the archive is one click away. The aside's notes are `h3` under the
section's `h2`.

**Dates:** a short month never has a full stop: "11 sep", "27 nov 18:30". `formatDate`
strips Intl's, so the rule holds wherever a short format is used.

## Tidskriften (2026-10-24)

The second pass, asked for as "more like a magazine, with better use of images
for articles and alerts, so the page feels alive". Benchmarked against Audubon,
National Geographic, Monocle and BirdLife Sverige (fetched), and The Atlantic
and NYT Magazine (from their known layouts).

### What changed in the brief

The notebook direction was written when the import was expected to bring almost
no photos, so a typographic page was right for the data. The data turned out
otherwise:

- **Articles:** 8 of 353 have a cover, but **222 carry photos in the body** —
  71% of the past year's posts. Every photo-less post of the past two years is
  a short notice (110–710 characters).
- **Larm:** 64% have a photo, 77% in the past month.

The site was hiding them. The spine stays — the date margin, Inter only, green
only for action, no cards, no all-caps, no middle-dot strings — and "quiet
everywhere" becomes **"the members' photos carry the page"**.

### Principles

1. **Anything with a photo shows it**, at the ratio its role uses.
2. **The date margin stays the spine**, on the lead and in every list.
3. **Size makes the hierarchy:** a 2:1 lead, then 3:2 for everything else, at
   the size its role gives it: tiles, prints, thumbnails. No kicker labels
   beyond the lead's category. (The larm prints were 4:5 until 2026-10-24; see
   the rail below.)
4. **No placeholders.** A story without a photo is type, never a grey box. That
   is honest because those stories are notices.
5. **No text over photos**, no gradient scrims, no carousels, no hover zoom.

### Where an article's photo and opening line come from

`src/lib/teaser.ts`, read from the stored, sanitized body, so the article page
and the import are untouched:

- **Photo:** the cover if the editor set one; otherwise the first of the body's
  opening six photos that is landscape (w/h ≥ 1.2) and at least 960 px wide;
  otherwise the first at least 480 px wide; otherwise none.
- **Opening line:** the hand-written excerpt; otherwise the first paragraph
  that isn't empty, doesn't hold an image, isn't the caption the import wrote
  after one, isn't a photo credit and doesn't merely repeat the title. Cut at a
  word with "…". On the newest 40 posts this gave 40 opening lines and no photo
  credit.

### Home

```
desktop (lg)                                          360 px
[ lead photo, 2:1, 64rem ]                            [ lead photo 3:2, full-bleed ]
onsdag      Inför Smålandsrallyt        Närmast i     onsdag 30 september  Tävlingar
30 sep.     opening line …              programmet    Inför Smålandsrallyt  ← display
Tävlingar                               (≤ 3 events)  opening line …
                                        Hela progr.   Närmast i programmet (≤ 3)

Senaste larmen                          Alla larm     Senaste larmen       Alla larm
[3:2][3:2][3:2][3:2][3:2]                             [3:2 ][3:2   → swipe
Järnsparv / Nära Klintbadet / i går 08:25
        Övriga larm
22 okt. 12:46  Kungsfiskare  Reningsdammarna  Åsa Andersen   ← one line each

Fler artiklar                       Alla artiklar
[3:2]       [3:2]       [3:2]                         tiles stacked full width
18 okt. Tävlingar / title / opening line
30 sep.     Medlemsmöte …                             the dated list,
 6 sep.     Nu finns …                                thumbnail on the right
18 juni     upprop 2026!                 [3:2]
```

- ~~**The lead** is the newest of the latest four articles with a hero-worthy
  photo, so the page opens on a picture rather than on "programändring!" at
  72 px.~~ Reversed 2026-10-28: it put "Inför Smålandsrallyt" (30 Sep, wide
  photo) above "Programändring!" (18 Oct), the post that moved its date, and
  the page read as out of date. **The newest article always leads**
  (`pickLead` in `src/lib/front-page.ts`). It gets the photo only when its
  first one is hero-worthy; otherwise it leads as plain type. The photo is
  cropped to 2:1 from `md` up (3:2 on a phone) so the headline stays above the
  fold at 1280×900.
- **"Närmast i programmet"** takes the column beside the headline from `lg` up.
  At `md` the container is only 45rem, so it sits under the lead there.
- **The larm rail** is the page's live part: the five newest larm with a photo,
  as 3:2 prints with the species, place and "i dag" / "i går" / date under each
  (`dayLabel`). They were 4:5 at first, to make the bird larger, but the
  members' photos are camera frames of about 3:2, so a portrait print kept half
  the width and cut off heads and tails (changed 2026-10-24 at the user's
  request). Below `lg` it scrolls sideways inside itself, snapping print by
  print, with no script. **"Övriga larm"** lists every photo-less larm newer
  than the last print, uncapped, so a rare bird reported without a picture is
  never hidden behind older photos (`splitLarm`). It is one line per larm,
  because full notebook rows under the rail outweighed the photos.
- **"Fler artiklar"**: the next three articles with a photo as tiles, with no
  card chrome and never a second row, then the rest as the dated list.
- Section headings are 1.5rem (`type-section`) with the one "Alla …" link on the
  same line, at the container's edge. Sections are still separated by space,
  not rules.

### Lists and related blocks

- **The article list** (`/artiklar`, categories, the home page) puts each
  article's photo on the right as a 3:2 print, aligned to the container's
  edge. A row without one simply has none.
- **`/larm`** shows the photos in a right-hand column (18rem, 3:2) from `md` up,
  so they line up like a contact strip and the log is half as long; on a phone
  they stay full width under the row.
- **"Mer i <kategori>"** under an article: the newest three in the category with
  a photo, as tiles; if none has one, the old list.
- **"Fler larm"** under a larm: the newest three with a photo, as a rail of
  prints, in the reading column's width.

### Photo sizes

Larm photos are members' full-size originals, so the route asks Storage for
fixed sizes (`src/lib/alert-photo.ts`; roadmap decision log, 2026-10-24):
480/960/1600 wide in the photo's own shape. The feed and the rail share the
480/960 files and crop them to 3:2 in CSS; a larm's page shows 960/1600 whole.
(The rail's Storage-cropped 4:5 sizes, `p480`/`p960`, went with the 4:5 prints.) Measured on the preview,
`/larm` went from 3.9 MB to 0.34 MB, and the home page shows 12 photos instead
of 2 in less weight than before (520–625 KB against 685 KB).

### Left for a later pass

- ~~The article page itself: a wide hero photo and real `<figure>`/`<figcaption>`
  captions.~~ Captions became figures in the editor and import; the hero came with
  Lupen (2026-11-14).
- Imported titles in lowercase or capitals ("programändring!", "EKEBACKEN 28
  APRIL") are for the editor to fix, not CSS.

## Polish pass (2026-10-24)

Every main page screenshotted at 360 and 1280 px (Gecko), reviewed, fixed and
shot again; the event page checked in Zen. Besides the footer, the article grid
and the section lists above:

- **Pages that can't read the menu still have one.** The prerendered 404 and
  legal pages, and any page whose navigation query fails, show
  `FALLBACK_MENU` (`src/lib/page-tree.ts`), the tree's six top-level sections.
  On a phone they had no "Meny" at all.
- **Events:** the time is a range, "18:30–21:00", on the start's day; "till …"
  only when it runs past the day. "Hela programmet" closes the page.
- **Article categories on a phone** are one row that scrolls sideways; wrapped,
  they took three rows of 44 px targets above the first article.
- **Every page intro is the grey ingress.** Larm and Lokaler had theirs in ink.
- **Icons:** the club's emblem is the favicon (64 px) and the home-screen icon
  (180 px, on white because iOS fills transparency with black), both imported
  so they get `/_astro/` names. The green SVG favicon read as a tick at tab size
  and is gone, with its `run_worker_first` exclusion.
- **Link previews:** Open Graph and Twitter-card tags in `base.astro`; the home
  page, articles and larm pass a photo. A larm's description says "nära
  Klintbadet", not "vid Nära Klintbadet".

## Ordval (2026-10-24)

The copy was benchmarked against how Swedish bird clubs actually write:
BirdLife Sverige (birdlife.se), Skånes Ornitologiska Förening (skof.se),
BirdLife Västmanland (vof.birdlife.se and its printed autumn programme) and
BirdLife Östra Småland (osof.se). The brief was copy that reads less generated.

**The clubs' vocabulary, which the site follows:** *Bli medlem*, *Program*,
*exkursion*, *innemöte*, *samling* ("Samling: 18:00 vid …"), *samåka*, *fika*,
*Fågellokaler* (SkOF, BirdLife Västmanland), *Aktuella obsar* (SkOF), *Rapportera
fåglar*, *prenumerera på programmet* (BirdLife Västmanland: "Vill du få VOF:s
program i din kalender kan du prenumerera på det"), *Ändringar i programmet kan
tillkomma*.

**What read as generated, and what replaced it:**

| Before | After | Why |
|---|---|---|
| Lokaler (heading), "Klubbens lokaler" | Fågellokaler | "lokaler" alone is also the club's premises; the clubs write *fågellokaler* |
| "Platsen visas ungefärligt, som närmaste lokal." | "Platsen anges ungefärligt, med närmaste fågellokal." | the old clause didn't parse |
| "Med klubbens app larmar du själv och får larmen som notiser i mobilen." | "Ladda ner klubbens app, så kan du själv larma och få larmen direkt i mobilen." | a plain instruction, not a feature list |
| "… och nya datum kommer med av sig själva." | "… och ändringar kommer med automatiskt." | personified dates |
| Också larmat | Övriga larm | |
| I det här avsnittet | Här hittar du | a translation of "In this section" |
| "så att Cinclus hittar fram" | "så att Cinclus kommer fram" | the post *kommer fram* |
| "Klart! Programmet och Cinclus kommer …" | "Sedan är du medlem. Cinclus med årets program kommer i brevlådan …" | |
| "… kunde inte läsas just nu" | "… kunde inte hämtas just nu" | "could not be read" |
| Till innehållet | Gå direkt till innehållet | the standard Swedish skip link |

**Rules of thumb:** name things the way a member says them, not by what they
do ("Övriga larm", not a description); no exclamation marks in running text;
no personified objects (dates that arrive, magazines that find their way);
don't promise members something the programme gives everyone (excursions are
open to all, so membership is Cinclus and supporting the club, not access).

The Klubben page's own membership paragraph (code, not `pages`) had the same
promise; it now reads "Som medlem får du programbladet Cinclus och stöttar
klubbens fågelskydd".

Not changed, as the user's to decide: the menu's *Artiklar* (every benchmark
says *Nyheter*) and *Lokaler* (*Fågellokaler*), which live in the page tree,
and Klubben's body copy, which lives in `pages`.

## Hierarki (2026-10-24)

A review of type, visual hierarchy and semantic colour across the public
pages, at 360 and 1280 px in Gecko and in Zen. Every type size on the public
site now comes from a named role (see "Type"); the ad-hoc `text-lg
font-semibold` and `text-xl` titles are gone.

**Found and fixed:**

- **Headings the size of what they head.** The programme's month headings and
  the lokal page's "På lokalen" / "I närheten" were 18 px semibold, the same as
  the entries under them. They are `type-section` now.
- **Four sizes within 2 px** for titles (18, 20) and leads (18, 19). Article
  tiles were 20 px and the rows under them 18 px, in the same section; all
  entries are `type-item` (18 px), so "Fler artiklar" clearly outranks them.
- **The larm page stacked four grey styles** under the place (italic 16,
  meta 14/500, body 16, then a margin). The scientific name now sits under the
  species, as in a field guide; under the place, one meta line holds the
  rarity and the observer.
- **The event page put the ingress below the place**, a 19 px grey line under
  an 18 px one. The summary is the ingress, under the title; the place sits
  level with the date, as on a larm.
- **The larm rail mixed two 14 px weights** (place 400, time 500); both are
  `type-meta`.
- **Green links gave no hover feedback** unless they were in body text. The
  `link` utility gives every green link the body's 2 px hover underline.
- **The phone menu marked the current page in green**, which elsewhere means
  "action"; it now has the desktop menu's ink and green underline.
- **Blyerts** went from 6.0:1 to 7.1:1 (see "Colour").

~~**Left open:** photo captions are paragraphs at body size.~~ Done the same
day: the editor has a figure node, and the stored articles' captions went back
into figures (see "Rendered content" and docs/wp-import.md, "Tidying").

## Tokens

### Colour

Since 2026-12-20 the public site follows the device by default. **Utseende**
sits beside the languages in the desktop strip and inside Meny on a phone.
System, Ljust and Mörkt match the native app. The public shell reads the
local preference before paint. System removes it. Without scripting the page
follows the device and hides the picker. Admin always uses the light palette.

Dark paper starts at the app's `#080B09`. Bläck becomes `#F2F5F3` and
Blyerts `#A3AFA8`, so a long caption stays comfortable to read. Gran
(`#102820`) keeps the day list and footer distinct. Reflex stays yellow.
Green links use `#42BD75`. Filled actions use `#32B364` with `#06160D`
lettering. Keep photographs in their original colours, including in the viewer.
Only the map tiles get a filter. SVG figures use CSS variables and ECharts
reads the matching literal palette in `lib/charts/theme.ts` on each redraw.

The light palette follows.

The values as they stand in `global.css` (the tinted neutrals since Dagslistan,
2026-10-31; the paragraphs under the table record how they got there):

| Name | Value | Contrast on Papper | Use |
|---|---|---|---|
| Papper (background) | `#FFFFFF` | | page |
| Bläck (foreground) | `#17201D` | 16.7:1 | text |
| Markarydsgrön (primary) | `#137D41` | 5.2:1; white on it 5.0:1 | links, the one button, focus |
| Blyerts (muted-foreground) | `#53605B` | 6.6:1; 5.9:1 on Is | dates, ingress, excerpts, meta (`type-label`) |
| Is (muted) | `#EEF3F1` | | pale surfaces, a photo's placeholder |
| Gran | `#14302A` | white on it 14.1:1 | the bands: day list, jubilee, footer (`surface-gran`) |
| Reflex | `#F2C230` | 8.4:1 on Gran | status on Gran only, never text on white |
| Larmrött (rarity) | `#C42A20` | 5.7:1 | the two rarest levels |
| Linje (border) | `#DDE5E1` | | the header rule, tables (decoration) |

- **Blyerts differs from the app.** It was the app's `#737373`: 4.7:1 on
  white passes AA, but the public site sets places, observers and dates in it
  at 14 px, and it failed AA on the `muted` grey (4.3:1). It went to `#636363`
  (6.0:1), then to `#585858` in the hierarchy pass: ingresses and excerpts are
  read, not glanced at, so all text on the page now meets AAA. It stays well
  clear of Bläck, so grey still means "secondary". Green, Inter and everything
  else stay shared.
- **Open, admin only:** the admin's fields are shadcn `base-luma` pills, filled
  with `--input` at 50% (`#F2F2F2`) and no border, so their edge is about
  1.1:1 against the card; WCAG 1.4.11 asks 3:1. Darkening the fill only made
  heavy grey bars. The fix is outlined fields, an edit to the generated
  `input`, `textarea` and `native-select`. The public search field has its own outline.
- **Focus:** a 2 px `--ring` outline, offset 2 px, on anything without its own
  focus style. The inherited outline was the ring at 50%, 2.1:1.
- The browser toolbar follows the paper colour. Native controls use the active
  colour scheme. The admin shell retains `only light`.

Colour stays reserved for action and status, as in the app. Nothing on the
public site is green unless it is a link or a control.

- **Links, three kinds, one meaning each.** A standalone action or a link in
  a sentence is green and underlined (`link` in `global.css`, 2 px on hover,
  like `.content a`). A title that links stays ink, with a green underline on
  hover. Navigation is Blyerts, and the current page is ink with a 2 px green
  underline, on the desktop menu, the phone menu and the category tabs alike.
- **Status:** Larmrött marks the two rarest levels, always beside the label
  ("Sällsynt"), never colour alone. A green map pin marks a lokal with larm in
  the last fortnight; the pins are controls, and the ingress says what green
  means.

### Type: Alegreya for titles, Inter for reading

The roles as they stand in `global.css` (Alegreya since Dagslistan, the
`type-label` … `type-item-aside` roles since Linjalen; `type-day` went in Spalterna). Alegreya's small x-height sets a
step larger than Inter would.

| Role | Face | Size | Weight | Leading | For |
|---|---|---|---|---|---|
| `type-display` | Alegreya | `clamp(2.5rem, 1.75rem + 3.2vw, 3.75rem)` | 700 | 1.04 | the lead story |
| `type-title` | Alegreya | `clamp(2.25rem, 1.8rem + 1.8vw, 3rem)` | 700 | 1.08 | a page's h1 |
| `type-section` | Alegreya | 1.75rem | 700 | 1.15 | a section's heading, a body's h2 |
| `type-item` | Alegreya | 1.3125rem | 700 | 1.25 | an entry's title in every list |
| `type-item-aside` | Alegreya | 1.0625rem | 700 | 1.3 | an entry's title in the aside |
| `type-ingress` | Inter | 1.1875rem | 400, muted | 1.5 | a page's ingress, a section's lead sentence |
| `type-fact` | Inter | 1.125rem | 400 | 1.5 | an aside note's fact |
| Body | Inter | 1rem → 1.0625rem (`.content`) | 400 | 1.65 | running text |
| `type-meta` / `type-label` | Inter | 0.875rem, tabular | 500 | 1.4 | dates, labels, a row's place (`type-label` in Blyerts) |
| `type-caption` | Inter | 0.875rem | 400, muted | 1.45 | photo captions, footnotes, sources |
| `type-latin` | Alegreya italic | the role's | 400 | the role's | scientific names |

The Inter-only scale this section was first written for, kept for the record:

#### Inter with its optical-size axis (2026-09-19 to 2026-10-31)

`@fontsource-variable/inter/opsz.css` replaces the plain variable file: +25 KB
for the Latin subset, which covers å, ä and ö. With `font-optical-sizing: auto`,
text from 32 px up gets the display cut on its own: tighter spacing and crisper
joins. The scale roughly follows a classic progression (16 · 18 · 21 · 24 · 32 ·
48 · 72).

| Role | Size (mobile → desktop) | Weight | Tracking | Leading |
|---|---|---|---|---|
| Display (lead story) | `clamp(2.5rem, 1.3rem + 5.2vw, 4.5rem)` | 700 | −0.035em | 1.02 |
| H1 (article, page) | `clamp(2rem, 1.5rem + 2.4vw, 3rem)` | 650 | −0.025em | 1.08 |
| H2 (`type-section`) | 1.5rem | 600 | −0.015em | 1.2 |
| H3 | 1.25rem | 600 | −0.01em | 1.3 |
| H4 | 1.0625rem | 600 | 0 | 1.4 |
| Entry title (`type-item`) | 1.125rem | 600 | −0.01em | 1.35 |
| Fact line (place on a larm or event) | 1.125rem | 500 | 0 | 1.55 |
| Ingress | 1.1875rem | 400, muted | 0 | 1.5 |
| Body | 1rem → 1.0625rem | 400 | 0 | 1.65 |
| Meta / dates | 0.875rem, `tabular-nums` | 500 | 0 | 1.4 |

- The reading measure is at most **38rem** (about 68 characters). A caption
  under a chart wider than the text track (`ChartFigure`, the species figures)
  takes `measure-caption`, 44rem, so it doesn't stop short under the figure
  (2026-11-16).
- Wrapping (2026-11-16). Gecko, the user's Zen, has no `text-wrap: pretty`, so
  `pretty` is plain greedy wrapping there. `balance` for short text that is one
  to three lines in its own box: page titles (`type-title`, `type-display`), list
  titles (`type-item`), register notes, the header panel's descriptions. Never
  `balance` on a sentence heading or a paragraph that runs three lines on a
  phone: it narrows every line, which reads as cut short. `type-section` is
  `pretty` for that reason.
- **Every list uses `type-item`** for its entries' titles: articles (tiles and
  rows alike), larm, events, lokaler, a page's subpages, the fee table. A
  heading over a list is always `type-section`, so it outranks its entries
  by at least 1.33×; the month headings in the programme and "På lokalen" /
  "I närheten" were the size of their own entries until 2026-10-24.
- No all-caps anywhere. Labels are sentence case.

### Space and shape

- A 4 px base. Sections are separated by **space**, not rules: 3rem on mobile,
  4.5rem from md, on every page (`page-stack`, since Linjalen); a page's header
  sits 2rem / 2.5rem above what follows, and a heading 1.5rem above its content.
- There's one rule on the whole page, under the header.
- Radius by role, not one radius for everything:
  - photos 4 px, so they read as prints;
  - the button uses the token radius;
  - the mobile menu panel has none.

## Layout

The page is one left-aligned column (38rem) with a **margin column** (7rem) on
the left from 768 px up. The header and footer span a 64rem container.

### Header

```
desktop ≥ 768 px
( ◉ ) Markaryds Fågelklubb          Artiklar  Larm  Program  Obsar  Lokaler  Klubben  [Bli medlem]
      Fågelskådning och naturliv
      i Markaryds kommun
────────────────────────────────────────────────────────────────────────────────────

360 px
( ◉ ) Markaryds Fågelklubb              [ Meny ]
────────────────────────────────────────────────
```

- **The club's emblem** (the dipper and "1986", added 2026-10-24) stands left of
  the wordmark, as tall as the name and tagline together: 44 px on a phone, to
  match "Meny", 48 at `md`, 64 at `lg`. On a phone the name wraps to two lines
  beside it, "Markaryds" over "Fågelklubb", as the emblem itself sets them. From
  `lg` the tagline is two lines, broken after "naturliv": on one line, beside
  the emblem, it pushed "Klubben" under the menu. It is the app's own artwork
  (`splash-icon.png`), a white disc in a black ring; it is not redrawn or
  recoloured. It links home but is hidden from
  assistive tech and the tab order, since the name beside it is the same link.
- The club's name is a wordmark in Inter at 600 weight, linking home. The
  tagline shows from 1024 px up (`lg`; it was 768 until 2026-10-24, where it
  widened the wordmark's column enough to wrap "Klubben" onto a second line).
- **Section panels (2026-11-14; replaces "No dropdowns").** From `lg`, the
  sections with pages beneath them (Obsar, Klubben) and Sök open a
  full-width panel under the bar instead of costing a page load first. The old
  rule sent a member who wanted Ligan or Referat through the section page
  every time. The panel follows the disclosure-navigation pattern: opened by
  click or Enter, **never hover**; one open at a time; Escape closes it and
  returns focus; a click outside or focus leaving the header closes it.
  - It lies on the page's own spread: the section's name in Alegreya in the
    margin, one line about the section and its pages (title, plus one line of
    what it holds) in the text track, links that leave the site in the aside
    with an outbound arrow. No shadow, no card: the header unfolds, and its
    rule moves to the panel's foot.
  - The section's own page is the first entry of its list, so the panel is a
    shortcut, never the only way in.
  - **Each kind of navigation lives in one place (2026-11-15).** The header
    chooses a page; a page's own controls only change what it shows (the
    category tabs, a year strip, Markarydslistan's two orders). The user found
    the section menu repeated under every Obsar title (header panel, then the
    same six pages as tabs, then a crumb) read like a site inside the site, so
    Obsar's tab row went: the crumb leads back to Översikt, which links to
    every Obsar page. Artiklar lost its panel for the mirror reason: its
    categories filter the list, so they stay tabs on `/artiklar`, and
    Artiklar is a plain link (which also took the category read off every
    page's navigation).
  - What each panel lists is `src/lib/site-menu.ts`: Obsar's own pages (`OBSAR_PAGES`, in code) followed by
    the tree's *Rapportera* and region links, Klubben's tree pages. The tree's
    kommun links under Obsar still point at Artportalen and are not shown.
  - The server renders plain links; `SiteHeader.astro`'s script swaps in the
    buttons. Without it, the bar is the row of links it was.
- **Sök (2026-11-14):** from `lg` a button with the magnifier opens a search
  panel with the field focused, the shortcuts "Gå direkt till" in the aside,
  and `/` opens it from anywhere outside a field. Below `lg` it's a round
  magnifier beside "Meny" that goes to `/sok`, which focuses its field while
  it's empty and offers the same shortcuts; the menu no longer carries a form.
  `/sok` says how many hits there are.
- **Mobile menu:** a `<details>` disclosure labelled "Meny", which opens the
  whole menu, each section's pages under it (two-up from `sm`). No JS. Only the
  site's own pages (2026-11-16): Obsar's grouped links (Rapportera, the counties)
  stay on /obsar and in the desktop panel, or they push Lokaler and Klubben below
  the fold.
- The current section is marked with `aria-current` and underlined in green.
- **Languages (2026-11-17):** a strip above the bar from md, "English" and
  "Deutsch" beside a globe, and the first row of Meny on a phone. See
  [Besökare](#besökare-2026-11-17).

### Sponsorer (2026-10-24)

The WordPress site showed four sponsors in its left rail, under "Sponsrad av:".
The brief: on the first screen, but not overly exposed.

```
desktop ≥ 768 px
( ◉ ) Markaryds Fågelklubb          Artiklar  Larm  Program …  [Bli medlem]
────────────────────────────────────────────────────────────────────────────
                     Sponsrad av   Sparbank   Balkheds   Gränsbygden   Derome
[ lead photo, 2:1                                                          ]

360 px, after the lead and "Närmast i programmet"
Sponsrad av
Sparbank      Balkheds
Gränsbygden   Derome
```

- **A credit line, not an ad slot.** From `md` up the sponsors sit right-aligned
  between the header and the lead photo, the way a magazine credits a sponsor
  beside its masthead. They are on the first screen at every desktop size and
  push the lead down about 20 px. On a phone the same line would put the lead
  photo below the fold, so there they follow the lead and the programme. The
  component renders twice, one hidden at each width (`Sponsors.astro`).
- **One ink.** The logos came in four styles (three white for WordPress's black
  sidebar, one blue on a white box), so each file is an alpha mask and CSS
  paints them all `muted-foreground`, `foreground` on hover. That makes them
  quiet, makes them agree with each other and keeps the site's colour on
  action. It costs the bank's orange coin, which reads as a
  grey one.
- **Sized by eye to weigh the same**, not to one height: equal height made the
  bold wordmarks (Derome, Balkheds) shout and equal area lost the bank's thin
  serif.
- Home page only. `rel="sponsored"` on each link. The list lives in the
  component; making it editable in `/admin` needs a table and is not built.

### Home

```
360 px                                   desktop
────────────────────────                 ───────────────────────────────────────────
[ lead photo, full-bleed ]               [ lead photo, 64rem wide, natural ratio   ]

Lördag 19 september                      lördag         Sträckräkning på
Sträckräkning på                         19 september   Skararps ängar          ← display
Skararps ängar          ← display        Referat
                                                        Ingress, two or three lines,
Ingress …                                               muted.

Tidigare                                 Tidigare
12 sep   Titel på artikeln               12 sep         Titel på artikeln
         Ingress på en rad …                            Ingress på en rad …
 3 sep   Titel …                          3 sep         Titel …
…                                        …
Alla artiklar                                           Alla artiklar
```

- The lead article's **whole headline is the link**. There's no "Läs mer" and
  no arrow.
- **Without a cover photo, the lead is purely typographic.** The display
  headline carries it, and the layout must not leave a hole. ~~Only 14 of the
  353 WordPress posts have a featured image, so this is the common case until
  the import picks a cover (step 8, F2).~~ The import set 8 covers, but 222
  posts carry photos in the body, so this is now the rare case; see
  [Tidskriften](#tidskriften-2026-10-24).
- ~~**"Tidigare"** holds the next 8 articles: the date in the margin column
  (day and month; the year only when it differs from the current year), the
  title as the link, one line of ingress.~~ Replaced by "Fler artiklar"
  (2026-10-24).
- ~~**Room for later steps:** larm (step 4) goes between the lead and
  "Tidigare", and the next program item (step 5) above the lead.~~ Both are
  there now. Each shows nothing at all when it is empty; no placeholders.

### Article list (`/artiklar`, categories)

```
Artiklar                                   ← H1
Alla  Föreningsaktuellt  Referat  Program  ← category links, current underlined

19 sep   Sträckräkning på Skararps ängar
2026     Ingress …
12 sep   …
…
Äldre artiklar                             ← keyset link, and "Nyare artiklar" when not first
```

The year prints in the margin under the first entry of each year, so a scroll
back through time reads like turning notebook pages.

**A category's page has an ingress (2026-11-18)** when the category has a
description, under its name and above the tabs, the role every page's opening
line has; it is also the page's meta description. A member found "Mötesplats
Ekebacken" listed with nothing to say what it is. The text is
`categories.description` (migration `20261118203552`), edited at
`/admin/kategorier`, plain text up to 300 characters like a page's description;
empty prints nothing. The site reads whole category rows, so it works before the
migration is applied as well (`src/lib/category-description.ts`). Since the same
day a renamed category also **keeps its slug**: the admin derives one only for a
new category.

### Article

```
desktop
Artiklar / Referat                        ← breadcrumb links
               Sträckräkning på Skararps ängar          ← H1
lördag         Ingress … (or the cover, or the body: whatever comes first)
19 september
2026
Text: Anna A.
               [ cover photo, column width ]
               Body, content.css, 38rem …
```

- **The date sits beside the first thing after the title.** The article is one
  grid; the margin block is placed in row 2 spanning two rows, and everything
  else flows down the reading column. As a header row of its own it opened a
  120 px gap between title and text on every article without an ingress, which
  is nearly all of them (fixed 2026-10-24). The event page works the same way.

- On mobile, the margin collapses into one meta line above the body: the date,
  then "Text: …" on the next line. There are no middle-dot strings.
- After the body comes "Mer i Referat", with "Visa alla" to the category.
- A shared article shows its first photo and opening line (Open Graph), so a
  link posted in a Facebook group isn't a bare URL.

### Larm (`/larm`, `/larm/<id>`)

A larm has no headline. It has a species, a count, a place and a time — which is
the notebook entry the direction above describes, almost literally. So the row
is built from those and nothing else:

```
desktop
19 sep.        Kungsörn  2 ex.  Mycket sällsynt     ← species is the link
2026           Nära Hualtet    Anna Andersson      ← place, then observer
08:15          [ photo ]
```

- **The margin carries the clock**, which articles don't have: date, year when
  it changes, then the time. `tabular-nums`, as everywhere.
- **Place and observer are two elements in one flex row**, separated by a gap.
  Not a `·` string — the same reason the article meta is split into lines.
- **`N ex.` only when N > 1.** "1 ex." is noise, and "ex." is how a birder
  writes it.
- **Rarity is the club's number, as a chip** (since 2026-11-14; the members
  asked for it). Every larm carries its 0–5 prefix in a small chip after the
  species, the app's `RarityBadge` idiom: solid larmrött and orange at 0–1,
  quiet but stepped from 2 (amber) through 3 (tan) and 4 (blue-grey) to 5 (Is).
  The hues are the app's; each foreground is a step deeper so the digit clears
  4.5:1 (`--rarity-0` … `--rarity-5` in `global.css`, `RarityChip.astro`). The
  chip keeps its colours on the Gran band. The **word** still prints beside it
  from "Ovanlig" (level 2) up, which explains the number to a newcomer, and is
  the chip's hover title and screen-reader text at every level. A larm's own
  page gives rarity its own note, "Prefix", right after "När" (renamed from "Raritet" and "Sett" on 2026-11-16: "Raritet" called an Allmän species a rarity; "Prefix" is the club's own word for the number). *Superseded:*
  the first build printed only the word, reasoning that 191 of 238 larm are
  level 4–5 so a badge would be noise; the members read the number, so it
  goes on every row.
- **Photos.** Member uploads carry no stored dimensions, so both pages reserve a
  3:2 box and nothing shifts as they load. The feed **crops** (`object-cover`)
  to keep the list's rhythm; the detail page shows the photo **whole**
  (`object-contain`), portrait or landscape, which is where the brief's
  "uncropped where the layout allows" actually applies. The feed is 12 per page,
  not 20, and lazy-loads: originals average 0.5 MB and there is no transform
  service. (Superseded 2026-10-24: Storage resizes the photos now, so the feed
  loads 480/960-wide WebP files of about 27 KB, and shows them in a right-hand
  column from `md` up rather than across the reading column.)
- ~~**Full-size photos appear on `/larm` and on a larm's own page; the home page
  gets thumbnails.**~~ (Superseded 2026-10-24 by the larm rail.) The first draft showed full-width photos everywhere, and
  four of them under the home page's lead article made the larm section the
  largest thing on the page, against the rule that the lead is the one loud
  thing. So "Senaste larmen" shows each photo as a small square print beside
  its row (`photos="thumb"`: 80 px on a phone, 112 px from `md`), with the text
  kept together on the left; a larm without a photo is just the plain row.
  The thumbnails still load the originals, since there is no transform
  service, but they lazy-load below the lead. "Fler larm" on a larm's own
  page and the lokal pages stay photo-free (`photos={false}`).
- **The page says the place is approximate**, under the heading on `/larm` and
  again on the detail page. Readers deserve to know that "Nära Hualtet" is a
  deliberate blur, not a measurement.
- **Where to get the app** (`AppLinks.astro`, 2026-10-24): one sentence in the
  app's own verbs ("larmar", "notiser") and two plain links, App Store and
  Google Play. It sits under the ingress on `/larm` and closes "Senaste larmen"
  on the home page, after the larm rather than before them. Not the stores'
  badges: two black slabs would be the loudest thing in the section. Both links
  always show, because the pages are cached alike for every visitor.

### Kalender (`/kalender`, `/kalender/<månad>`, `/kalender/<slug>`)

The programme is the one part of the site that is read **forwards**. Everything
else here is a record of what happened; this is what a member is deciding
whether to come to. The row is the larm row's grammar with two changes that
follow from that:

```
desktop
September 2026                               ← month heading

fredag         Ugglespaning vid Hualtet      ← title is the link
25 sep.        Exkursion   Samling vid Ekebacken
14:38          Vi lyssnar efter pärluggla …
```

- **The weekday is spelled out**, because that is how the club writes its
  programme ("Lördag 21 februari – Ugglespaning") and it is what a member reads
  first when deciding whether they can come. Larm and articles print only the
  date.
- **No year in the margin.** The month heading above the list carries it, so
  repeating it per row would be the noise the article list avoids by printing
  the year only when it changes.
- **Type and place are two elements in a flex row**, not `Exkursion · Ekebacken`
  — the same rule as the larm row's place and observer.
- **"Övrigt" prints nothing.** The type is shown only when it says something;
  an event whose type is "other" is described by its own title.
- **A grid was rejected.** The club runs a couple of events a month, so a month
  grid would be mostly empty squares, and it reads badly at 360 px. The month
  pages are the same list, filtered, with the nearest months that have
  something in them linked at the foot — side by side in the reading column,
  not pushed to the container's edges, where they read as unrelated.
  **Since 2026-11-18 not the plain neighbours** (`nearestMonths` in
  `src/lib/event-month.ts`): a member reported that the earlier programme's
  links didn't work, and going back from January 2026, the first month with
  events, they led only to "Inga aktiviteter den här månaden", one empty month
  at a time back to 2000. The first and the last month with events link only
  one way.
- **The clock is dropped for an all-day event** rather than printed as 00:00.

An event's own page follows the article page: the summary is the ingress,
under the title, and the **place sits level with the date**, as the first line
of the reading column, in 18 px medium ink (since 2026-10-24; before, the place
came above the ingress and was outsized by it). When and where read as one
row, the way the larm page sets where the bird was beside when. The margin
carries weekday, date, year, time, then the type. "Anmäl dig" is a plain green
link, not a button — the site spends colour on what can be clicked and keeps
the one button for elsewhere.

~~On the **home page** the next event sits **above the lead**, as one quiet line:
a small heading, the weekday and time, the title as the link. It is the first
thing on the page and the smallest, which is the point — the lead article stays
the one loud thing.~~ Since 2026-10-24 the next three events sit **beside the
lead headline** from `lg` up, in the column the reading layout left empty, and
under the lead below that; see [Tidskriften](#tidskriften-2026-10-24).

`/kalender.ics` is offered on `/kalender` as "Prenumerera på programmet", in a
sentence that says what subscribing does. It is not offered on an event's page,
where it would promise to add that one event and actually add the whole
programme.

### Lokaler (`/lokaler`, `/lokaler/<slug>`)

A map is the one thing on this site that resists a reading column, so it gets
treated as a picture: **the map is `/lokaler`'s one loud thing**, exactly as the
lead photo is the home page's, at the container's full 64rem with the 4px radius
photos use. The register under it is not a second copy of the map — it is the
map's keyboard and screen-reader equivalent, which is why the island marks
itself `aria-hidden` and its markers are not focusable. Put 61 pins in the tab
order and you have made the page worse for the people the register serves.

```
Lokaler
Klubbens lokaler i Markaryds kommun. En grön prick betyder att någon
larmat därifrån de senaste två veckorna.        ← the legend as a sentence, not a legend box

[ kartan, 64rem, kommungränsen streckad, 61 prickar ]

A      Agghult/Traryd
       Altaböke sjö
       Anderslöv             1 larm   senast 20 aug.
B      Broarna i Timsfors    9 larm   senast 16 aug.
```

- **The frame is near-square** (`aspect-square`, `md:aspect-3/2`). The kommun is
  19 km by 18, so a wide frame shows no more of it — it just zooms out until
  Laholm and Osby are on screen and the club's own ground is a patch in the
  middle. This was the first draft and the screenshot settled it.
- **The letter takes the margin**, printed only when it changes, which is the
  article list's year device applied to a register. Swedish collation, so Å, Ä
  and Ö file at the end and the heading agrees with the sort. On a phone the
  margin collapses and the letter **disappears** rather than sitting alone above
  the name, where it would only repeat the name's first letter.
- **The tally is two elements in a flex row**, `12 larm` and `senast 12 sep.`,
  never a middle-dot string. A lokal nobody has larmed from prints nothing, the
  way a common bird prints no rarity.
- **The tally counts only larm sent *from* the lokal** — the app's 300 m rule,
  nearest-wins. Counting the three-kilometre band too was tried and is wrong:
  109 larm lie within 3 km of Broarna i Timsfors and 9 came from it, and those
  109 are mostly the same reports counted again at every other lokal in town. A
  register built on that ranks a dozen places identically and calls each a
  hotspot. The 78 "at" larm partition cleanly across 22 lokaler.
- **Artportalen's reports too (2026-11-17).** The nightly-and-half-hourly job keeps
  the kommun's last 30 days of reports (`Recent`), now with each report's position
  and its uncertainty. `lokal-reports.ts` places a report at the nearest lokal within
  **1 km**, only one lokal, and never a report whose own uncertainty is over 1 km
  (one filed as "Markaryd, Sm" carries 2.3 km). Distance, not the site name: the two
  name places differently. /lokaler gets "Mest rapporterat den senaste månaden" (the
  six busiest, with the species) under the larm list, and the register a line
  "12 rapporter i Artportalen"; a lokal page gets "Rapporterat i Artportalen" (the
  newest twelve, with site and observers, each linked to its report) and an aside
  note. Larm and rapporter are never mixed: "larm" is the app's, "rapport" is
  Artportalen's. Tallies are figures, like the larm beside them; counts in a
  sentence are words up to twelve.
- **Pins are dots, not teardrops** — 9px, in the site's tokens, with a
  paper-coloured ring so they read over water, forest and road. Green for a larm
  in the last fortnight, Blyerts when quiet, matching the app's legend so a
  member reads the two screens the same way. This is the second place the site
  spends colour on status rather than action, after `--rarity`, and it earns it
  the same way: the app already teaches the code.
- **No popup.** Leaflet's default bubble is a white shadowed rounded card — the
  thing this design refuses everywhere else. Hover or touch shows a tooltip with
  the name; a click goes to the lokal's page.
- **The kommun's border is drawn** as a dashed ink hairline, from the polygon
  step 4 already needed (`src/data/markaryd-boundary.json`). Dashed because an
  atlas draws a boundary that way and it reads as one; the tiles draw the
  neighbouring län and kommuner too, so ours has to be the darkest line.
- **The map never eats the page's scroll** (`scrollWheelZoom` off; the zoom
  buttons and pinch-zoom remain), and its animation respects
  `prefers-reduced-motion`.

A lokal's own page follows the article page, with the map **where the article
has its cover photo**: where it is, is what a visitor acts on, the same reason
the larm page leads with where the bird was. It is a still — one dot, no
dragging, no zooming — at the reading column's width.

```
Lokaler / Reningsdammarna
              Reningsdammarna
              [ stillbild, 38rem, 2:1 ]
              Beskrivning, när det finns en          ← 4 of 61 have one today

På lokalen
15 sep.       Stjärtmes  9 ex.
18:17         Anna Andersson                      ← no place: the heading said it

I närheten
              De 12 senaste larmen inom tre kilometer från lokalen.
 2 sep.       Kungsfiskare
06:28         Nära Klintbadet   Per Persson
```

- **"På lokalen" prints no place.** The heading has already said where these
  larm came from, and the place ladder would print "Nära Reningsdammarna" on
  Rallvägen's page — true, since the two are neighbours, and a flat
  contradiction to read. The first build did exactly that and the screenshot
  caught it.
- **"På lokalen" is printed whole; "I närheten" stops at twelve.** The first is
  what the page is about and is the number the register promised, so all of it
  must be there. The second is context, and 3 km around tätorten is 60 larm and
  growing.
- **No counts in the headings** and no "Andra lokaler i närheten" at the foot.
  The site writes "Fler larm" and "Här hittar du", not "Fler larm (6)",
  and the breadcrumb already leads back to the map.
- A lokal with nothing says `Inga larm har skickats härifrån ännu.` and offers
  `Se alla larm`.
- **An active lokal names its recent birds** (2026-11-14): its map tooltip reads
  the name, then `Nyss: kungsfiskare, storskrake` in Blyerts under it, and its row
  in "Larm de senaste två veckorna" prints the same line. The row is the tooltip's
  accessible twin, so the two always say the same. Birds larmed *from* the lokal
  in the fortnight, newest first, at most five; never a protected species.

### Larm på kartan (`/larm/<id>`)

Since 2026-11-14 a larm's exact position is published (roadmap D1, revised), and
its own page draws it. **The map is the facts' picture**: it sits under "Plats" in
the facts column, square beside the photo, a 2:1 still in the text track when there
is no photo. On a phone it follows the photo, with the rest of the facts.

```
Plats
Nära Fjärholma                     ← links to the lokal's page
[ stillbild: fyndet, och lokalen som en ring ]
Öppna platsen i OpenStreetMap      ← the exact point, for a phone in the field
```

- **The fynd is a disc, not a dot**: 14 px, Gran, with the paper halo the lokal
  dots wear, so the two marks never read as each other. Larmrött for "Ovanlig" and
  rarer, the colour the text already uses for them.
- **The lokal the label names is a hollow ink ring**, unlabelled: "Plats" right
  above the map already names it, and OpenStreetMap usually prints the name on the
  tiles too, so a label of our own doubled it. The frame fits both, never closer
  than zoom 15, with extra room at the bottom for the attribution.
- **The tiles are toned down** (`map.css`: desaturated, a little lighter) on both
  maps, so OpenStreetMap's lime and pink sit under the site's palette instead of
  competing with Markaryd green. Only the tile pane is filtered; the marks stay
  crisp.
- **A still**: no dragging, zooming or tooltips; the OpenStreetMap link is the
  way to explore, and the no-JavaScript fallback.
- **A protected species gets no map at all**, and no lokal name either.
- The page's closing line says `Kartan visar platsen som angavs i larmet.`
- **Not on the home page.** A day map in the larm band was tried on 2026-11-14 and
  dropped: the paper map didn't sit well on the Gran band.

### Arter (`/arter/<slug>`, and Markarydslistan's A–Ö)

A page per bird (2026-11-14), the hub the Obsar registers and a larm's page link
into. It joins two sources that share no key (`src/lib/species.ts`): Artportalen's
taxa (every bird reported in the kommun) and the app's species list (the club's
prefix and the larm), matched on scientific name, then Swedish name. A bird gets a
page when Artportalen has seen it in the kommun or a member has larmed it; the
app's catch-all "Övrigt (ej fågel)" never does. The slug is the slugified Swedish
name; Artportalen's spelling of a bird the app names differently answers with a 301,
so any page can link a bird by name (`speciesLink`).

```
Markarydslistan
Gök                                         Prefix          [5] Allmän
Cuculus canorus                             Första fyndet   12 maj 1967
En flyttfågel som brukar komma till         Senast sedd     16 juni 2026
kommunen kring 7 maj.                       Rapporter       401 under 49 år
                                            Larmad          En gång
När den kommer
[ prickar över hela bredden, text till sidans kant; årtionden under ]
- - Brukar komma, 7 maj   ● I år   ○ Bara en eller två rapporter det året
I år kom den första 7 maj, som vanligt. Tidigast: 29 apr 2007.

Över året
[ staplar per vecka, alla år; den här veckan i bläck, de andra i en ljus ton ]
Flest rapporter kommer i maj. Den här veckan brukar den inte synas.

Larm
[ larmen, med bild i raden som på /larm ]  [ karta med alla larm ]
```

- **The width of the page (2026-11-17).** The whole page starts at the margin's
  edge, in line with the logo, as on the home page (`Section wide`,
  `SourceNote wide`): the page has no dates or labels for the margin, so at the
  text's edge every section read as a narrow page inside the page. The figures run to
  the page's edge, the larm dates sit in the margin as on /larm, and captions keep
  the reading measure. The name, its crumb and ingress start there too (`in-wide`):
  with the title alone at the text's edge, the page had two left edges.
- **What the bird is, once, at the top (2026-11-15).** An ingress under the name
  (`leadSentence`) says it: a summer bird's usual arrival, a winter guest's return
  and leaving, a resident, a rare guest, or a bird not seen in twenty years. The
  arrival caption and legend then don't repeat the usual day, and a bird with no
  migration season has no "När den kommer" section at all. A summer bird's leaving
  is left out: its median last report is when it goes quiet (gök: early July).
- **A bird that only passes says so (2026-11-17).** A review read as a birder found
  ejder, sjöorre, salskrake, blå kärrhök and bläsand "coming to the kommun" as if to
  breed, and rödvingetrast and vigg as winter guests that "stanna kvar". A summer
  bird reported in June–July in at most one year in ten, or a winter one in
  midwinter (8 January to February) in at most one in ten, is `passing`: "brukar
  passera kommunen kring 30 mar, men som inte stannar över sommaren", "passerar
  kommunen på våren … och igen på hösten". The next bird up, ljungpipare, is at
  13 %. A typical arrival after 5 June is no arrival (`LATEST_ARRIVAL`): hornuggla,
  a resident found by its begging young, had read as a migrant arriving 13 June.
- **The figures use the whole track**, from the text's edge to the page's
  (`Section`, as the Obsar charts), because the user found the page tight
  with everything in the 38rem text track and the aside empty below the facts.
  Captions keep the measure.
- **Each larm once.** A first build put the photo larm in a rail above the list
  and again in it; the list now carries each photo in its row, as `/larm` does.

- **The arrival strip is the page's one loud thing**: forty springs as dots, later
  lower as on a calendar page, the typical day dashed, this year in Markaryd green.
  Only for a summer bird; a winter guest's first report of a year is in January.
- **Both figures are server-drawn with no island**, unlike the Obsar charts: read at
  a glance, and the caption plus "Visa alla år" carry every value. The SVG holds
  only lines; the arrival dots are HTML over it by percentage, so they stay round,
  and each shows its year, date, how it compares and its report count on hover or
  tap, in CSS alone (the dots are `aria-hidden`; the table twin has the same).
  A year with one or two reports is a hollow dot: its "first date" is mostly when
  someone wrote it down, which is why the years before Artportalen scatter.
- **No trend claim.** A first build said "kommer elva dagar tidigare nu än de
  första åren"; the early years are thin reporting, not early birds, so it went.
- **A bird only Artportalen knows has no chip**: it isn't on the club's list, and
  "Allmän" could be badly wrong for it.
- **One list, two orders.** The first build had its own A–Ö register at `/arter`, a
  second list of the same 230 birds as Markarydslistan, and the user saw the overlap
  the same evening. So Markarydslistan is the one list: "I den ordning de kom" (the
  decades, its own story) and "A–Ö" (`?ordning=a-o`: the way to find a bird, with the
  chip, the year it was first seen and the larm count), switched by two plain links.
  `/arter` 301s to the A–Ö order, and a species page's crumb leads back to it.

- **No "Genom åren" (2026-11-17).** Bars of the bird's share of each year's reports,
  2001–2025, were built and dropped the same day. On the live data the share mixes
  how people report with how the bird does: from 2007–11 to 2021–25 it rose for
  garden birds (koltrast ×1.8, talgoxe ×1.45) and fell for birds people stop noting
  once they are common (trana ×0.65, though it has grown), and a real decline
  (tofsvipa, gulsparv) looks the same. Opportunistic reports give a bird's season,
  not its trend.

### Så här års

Which birds usually arrive in the kommun, or leave it, within two weeks of today,
from the last twenty years in Artportalen (`src/lib/season.ts`, the nightly `season`
key). On the home page in the bird row beside "Fynd i kommunen" (four birds a list,
linking to Flyttfåglarnas år), and on Obsar's Översikt after the year's headline (six). Two short registers (no lead sentence since 2026-11-15: it only
named the birds the lists name) with the usual date in the margin and this year's
status under each bird. Hidden when nothing falls in the window.

- **What kind of bird it is decides everything** (`seasonKind` in `taxa.ts`), from
  where its reports fall over the twenty years together: a summer bird has at most
  3 % of its reports in winter, a winter guest at most 1.5 % in high summer, and
  anything else is a resident with no season. Per-year first and last dates alone
  called tjäder a spring arrival (few report it before March) and pilfink a November
  departure (reports thin out); measured on the live data on 2026-11-14.
- A summer bird's dates are the medians of its spring arrival and its last report;
  a winter guest's come off the summer gap in its weekly reports: back in the
  autumn, gone in the spring. **The arrival is not always the first report**
  (`springArrival`, 2026-11-15): a report before 1 March followed by three weeks of
  nothing is a bird that wintered (a trana on Hammarsjön in January), and the
  arrival is the report after the gap. **A summer bird only "leaves" when its last
  reports usually come from 1 August on** (`LEAVES_FROM`): before that they are the
  last songs, and ärtsångare would have "left" on 27 June.
- A first report two months or more after the usual arrival is no arrival (a blå
  kärrhök only seen in September): the species page says "I år sågs den inte när
  den brukar komma" and leaves the year out of the figure (`NOT_IN_SPRING`).
- The ingress says "varje år" only for all twenty years ("nästan varje år" from 15)
  and names no season ("mest på våren") from fewer than five reports.
- **Two weeks either way, "så här års"**: a ten-day window left the block empty for
  weeks in late autumn, when little moves.

### Flyttfåglarnas år

The whole year behind "Så här års" (2026-11-17, `migration` in `src/lib/season.ts`,
chart kind `migration`), on Obsar's Översikt right after it: every bird the `season`
key holds (65 summer birds and 10 winter guests that day), each a heatmap row of its
weekly reports over the twenty-year window.

- **A heatmap, not bars from arrival to departure.** Half the summer birds have no
  departure (gök goes quiet in July: its last reports are the last songs), and a bar
  would invent one. The rows show where the reports fall, each scaled to the bird's
  own busiest week, as in Årets rytm.
- **In the order they come**: summer birds by usual arrival, so the spring runs down
  the figure as a diagonal; the winter guests in a second panel, by their autumn
  return. Every bird is named: ECharts drops every other category label unless told
  not to (`interval: 0`).
- **Now is green, as on a species page**: today is a solid green rule, labelled
  "I dag" under the figure (the y axis is inverted, so the line's end is at the
  bottom, clear of the months), and this year's arrival a green dot with a white ring,
  so it reads on a dark cell. A first report two months or more after the usual day
  gets no dot (`NOT_IN_SPRING`).
- **A row or a name opens the bird's page** (`chartHref`). "Visa datumen" under it
  lists every bird with its usual days and this year's, linked, for a keyboard, a
  screen reader and no script. Like the other heatmaps it has no SVG first paint, but
  its box is sized from the row count (16 px a row), so nothing moves when it draws.
- Hornuggla sorts last, "arriving" in mid-June: few report it before its young beg.
  That is what the reports say, and its row shows why.

### I backspegeln

Named "Förr om åren" until 2026-11-16; "I backspegeln" is what birders call it (Club300's
"I backspegeln 16/11"). No date in the heading: the list spans a week either side.

The kommun's rare birds from earlier years within a week of today
(`src/lib/past-sightings.ts`, `PastSightings.astro`), on the home page after "Så här
års". Artportalen says what was seen when; **the club's larm prefix says what is
rare**, joined on the scientific name, then the Swedish one (`matchApp` in
`species.ts`, the same rule as the species pages). No lead sentence (it only repeated
the list's first birds). **One list** (2026-11-16): the eight rarest, under one label
that names the dates, "Sällsynta arter 10–24 nov" (Spalterna), in two columns when
there is room; the newest year in the date column, the bird with its chip, its days
under it ("13 nov, även 16 nov 1986"). Hidden when nothing qualifies.

- **The rule**: prefix 0–2 only. Until 2026-11-16 a 3 or a 4 also counted in a year
  it was scarce here, under a heading of its own ("Ovanliga det året", then "Mindre
  vanliga arter"), to fill the weeks with no rare bird. A reader couldn't see why a
  "ganska allmän" skogsgås from 1996 stood on a list of past rarities, and no heading
  explained it. Measured on 68 years of the kommun's data on 2026-11-15, 0–2 alone
  gives a median of four a week, so the window is a week either side instead.
- **Data**: a species-year with at most ten reports keeps its days
  (`SpeciesYear.days`, `TaxonYear.d`); the nightly job writes them as twelve month keys
  (`ap:v1:past:MM`, `buildPast`), and the page reads one or two. A rarity that
  stayed long enough for more than ten reports in its year is missing. The prefixes
  come from `listSpeciesRarity()`, one select with no larm sweep.
- **±7 days**, round New Year, and 29 February between the 28th and 1 March.

### Året så här långt

This year against the same point in the last twenty (2026-11-15,
`src/lib/year-watch.ts`), on Översikt after "Flyttfåglarnas år" and as an "I år" fact on a
species page. Read from the per-taxon index, so it moves with every fast run.

- **Saknas i år**: a bird seen by today's date in at least 80 % of the window's
  years (a window of 15 years or more), not reported this year. Its usual first
  date in the margin. It must have been seen last year and in two of the last three,
  or a taxon Artportalen renamed would read as a bird gone missing.
- **Fler / färre rapporter än vanligt**: the bird's share of every report made before
  this week, against its average share by the same week over the window. A share,
  not a count: the kommun has twice the reporters it had in 2010, so counts rise for
  every bird. Twice or half the usual, with at least ten reports this year (more) or
  ten expected (fewer), and a bird seen by this date in ten of the years.
- **Words round toward the usual**: 5.6 times is "fem gånger", just over an eighth is
  "en åttondel", so a sentence never says more than the numbers. Each row also gives
  the counts ("44 rapporter i år, brukar vara 7"), and a footnote says that more
  reports can mean more birds or more people looking.
- **A species page's ingress names seasons, never "året runt" by default**: a bird
  with no migration season whose reports sit in one or two seasons is "mest på
  hösten" (vinterhämpling) or "mest under våren och hösten"; "året runt" only when
  three or four seasons each hold 15 % of its reports. A bird seen most years in
  three seasons and all but never in the fourth (under 2 %) is "utom på sommaren"
  (skogsgås), not "året runt"; a rare guest's handful of reports names no season.

### Page

The page title and body, in the same column. A section page (one with children)
ends with "Här hittar du", a small grey label over the list Klubben uses:
each title in ink at 18 px, green underline on hover, its description under it.
(It was a column of green underlined links until 2026-10-24, which read as a
sitemap.)

### Klubben (`/om-foreningen`, `/om-foreningen/medlemskap`) — 2026-10-24

Redesigned after an interview with the user, who called joining the section's
most important job. Before, Klubben was a heading over eight bare links; the
join facts were two paragraphs on Medlemskap with "2026" written into them, a
QR code only as a PDF and a broken email link to the kassör. Decisions, in
full, are in the roadmap's decision log.

- **Newcomers first.** Klubben is its own route
  (`src/pages/om-foreningen/index.astro`): the introduction, a "Bli medlem" row
  with the fee and a link onward, the club's text, then "Mer om klubben", each
  page with one line. Verksamhet's pitch and Allmänt's practical text folded in;
  both are drafts now and their URLs 301 to Klubben (`MOVED_PAGES` in
  `src/lib/wp-redirects.ts`, applied to the WordPress map's targets too).
- **The register.** The body's `## Rubrik` headings become the word in the
  7rem margin (`.content-register` in `content.css`), the same device as dates
  on the lists and letters on the lokal register. On a phone the word sits
  above its text, small. The admin keeps writing a plain column.
- **The join page** (`src/pages/om-foreningen/medlemskap.astro`) is the header
  button's target, in the order a newcomer acts:
  - **Avgift <år>:** a real table, label and note in the first cell (who gets
    Cinclus: vuxen and ungdom; a familjemedlem shares the household's) and the
    price right-aligned. Calendar year, no autumn rule.
  - **Så blir du medlem:** numbered, because it is a sequence. 1 pay (Swish
    number, bankgiro), 2 the message ("Anna Svensson medlem 2027"), 3 send the
    postal address by a **prefilled email or SMS** (Swish messages hold about
    50 characters, too few for an address). Then "Klart!" and when Cinclus comes.
  - **Frågor:** the contact person, with `tel:` and `mailto:` links.
- **Swish by device.** On a phone (`pointer: coarse`) each fee row ends in a
  "Swisha" link that opens the app with the amount and "medlem <år>" filled
  in; on a computer (`pointer: fine`) one QR code does the same with the amount
  left open. The link format is Swish's own QR generator output but **not
  documented** (`swishLink` in `src/lib/membership.ts` says where it was
  mapped); the number and bankgiro are always printed as text, so nothing
  depends on it. **Test it on a phone before launch.**
- **One source for the numbers:** `membership_settings`, one row, edited at
  `/admin/medlemskap` (year, three fees, youth age, Swish, bankgiro, contact).
  The contact holds the kassör's own address until the domain has role
  addresses (kassor@…), then it is one edit.
- **The header's one button.** "Bli medlem" is the public site's only filled
  button (`site.astro`): in the bar from `md`, where the menu collapses to
  "Meny" until `lg`; on a phone, the first thing in the opened menu. This
  reverses step 3's decision below, because the user now puts joining first.
- **Not done, waiting on the domain's email:** Kontaktpersoner rewritten around
  role addresses, with phone numbers only for those who want them.
- Filled actions keep a solid background on hover. The dark theme uses
  dark lettering to keep the brighter green legible.

### Footer

~~The club's name, the tagline and the webmaster address in muted text on the
page background, with no band of colour.~~ Rebuilt 2026-10-24 (polish pass): the
old footer floated halfway up every short page and gave a visitor at the end of
an article nowhere to go.

```
( ◉ ) Markaryds Fågelklubb                    Klubben              Appen
      Fågelskådning och naturliv …            Om klubben           Larm
      webmaster@markarydsfagelklubb.nu        Bli medlem           App Store
                                              Program              Google Play
                                              Prenumerera på …     Integritetspolicy
                                              Artiklar som RSS-…   Användarvillkor
```

- **A `muted` band** the width of the window: it marks the end of the page
  without a rule, and it sits at the bottom of a short page (the layout is a
  column of the window's height, `main` takes the slack).
- **Only routes that live in code**, so renaming a page in `/admin` can't break
  the footer; the page tree's pages are one click away in the menu.
- Two link groups side by side even on a phone, so the band stays short.
  Group names are small grey labels, links are ink with a green underline on
  hover, 44 px tall below `md`.

## Menu (signed off 2026-09-20)

Today's WordPress menu has 10 top-level items, and four of them are mostly links
out to Artportalen. The proposal is **five sections**, members' things first:

```
Artiklar              /artiklar                 (link entry)
Larm                  /larm                     (link entry, added in step 4)
Program               /kalender                 (link entry, added in step 5; it replaces the
                                                hand-edited Årsprogram page)
Obsar                 /obsar                    one section for today's "Obsar" and "Listor":
                                                  Rapportera på Artportalen, Kommunobservationer,
                                                  Årslista {year}, Markarydslistan, Observatörsligan,
                                                  the five regions (link entries)
Lokaler               /lokaler                  the map and the 61 lokal pages (step 6). The 9 WP
                                                lokal pages 301 here in step 8
Klubben               /om-foreningen            Verksamhet, Cinclus, Medlemskap, Kontaktpersoner,
                                                  Tävlingar (Vinterfågelrally, Smålandsrallyt),
                                                  Fågelholkar, Länkar
```

**2026-11-18, from a member's feedback:** Klubben's Tävlingar is called
**Utmaningar** (same URL), and **Inventeringar** (the year's survey species) sits
after it. The articles' tab "Program" is gone: "Program" now means only the
kalender (roadmap, F2).

- **Larm is its own top-level section**, not filed under Obsar, because the
  agenda calls it *"viktig funktion"* and because Obsar is where the club sends
  people *out* to Artportalen, while Larm is the club's own material.
- **Moved pages change path.** Medlemskap moves from `/medlemsskap/` to
  `/om-foreningen/medlemskap`, and `/svalan/` and `/listor/` become `/obsar`.
  Their old URLs go into step 8's redirect map along with the posts'.
- **Step 8 builds the tree from this, signed off 2026-09-20.** Step 3 runs on dummy pages
  that mirror the shape (`exempel-` slugs).
- **Year-dependent link text** ("Årslista {year}") is fixed by hand each New
  Year until F7 phase A computes it.

## Review against the brief

Where the first draft drifted to a default, and what changed:

- **The margin date list** risked becoming a broadsheet: hairlines between
  entries and dense columns. It now uses space between entries and one rule
  under the header only.
- **The article meta** was first drafted as `19 sep 2026 · Referat · Anna A.`,
  a middle-dot template string. It's now split into margin lines, each one
  piece of information.
- **"Läs mer →" under the lead** was the generic link. Removed: the headline is
  the link.
- ~~**A "Bli medlem" button in the header** served newcomers, whom the brief
  puts second. It moved to the footer and the Klubben section.~~ Reversed
  2026-10-24: the user puts joining first, so the header has it (see Klubben).
- **A green band behind the header** would have spent colour on decoration,
  which the app's own rule reserves for action. Dropped.
- **Kept deliberately:**
  - the date margin, which is the notebook's own structure, not a blog
    affectation;
  - the display-size lead, the one place the design is loud.

## Rendered content (`src/styles/content.css`)

One stylesheet for article and page HTML, scoped to `.content`. The Tiptap
editor loads it too, so the admin sees what gets published.

- `h2`–`h4` follow the scale; space above equals 1.6× the space below, so a
  heading binds to its section.
- Paragraphs and lists: `1em` between blocks. Lists are indented with outside
  markers.
- **Links** are green and underlined (`text-underline-offset: 0.2em`, 1 px,
  2 px on hover). In body text a link must look like one.
- `blockquote` is indented, in the muted colour, with no quote glyphs or bars.
- **Images:** full column width, `height: auto`, 4 px radius, `1.5em` vertical
  space. `width`/`height` are always present, so nothing shifts.
- **Captions** (`<figure><img><figcaption>`, 2026-10-24): meta size (14 px),
  Blyerts, 0.625rem under the photo, so a photo credit never reads as a
  paragraph of the article. The figure is as wide as its photo and the
  caption wraps under it (`contain: inline-size`), which matters for the
  300 px originals. In the editor, a selected photo gets a "Bild" row with
  "Lägg till bildtext" / "Ta bort bildtexten"; an empty caption shows a
  placeholder and is stored as the plain image.
- **Tables:** full width, meta-size text, a bottom border per row, and the
  header row at 600 weight. Tables scroll horizontally inside themselves at
  360 px; the page never does.
- **Embeds:** full width, no border, a 4:3 ratio for maps.
- `em` is italic (scientific names), and `strong` is 600.

## RSS (`/feed`, 2026-10-24)

The newest twenty articles as RSS 2.0, with each article's opening line,
category and photo (Media RSS), for feed readers and for the tools that post
a club's news to Facebook. It lives at `/feed` because WordPress had it at
`/feed/`, which the site 301s to `/feed`, so old subscribers keep it. Every
page links it for discovery (`rel="alternate"`), and the footer's Klubben group
lists it as "Artiklar som RSS-flöde". An hour's cache, as for the calendar.

## Obsar och statistik (2026-11-14)

The kommun's lists and history, read from Artportalen (roadmap F6/F7, step 10)
and drawn on the site instead of linking to Svalan. Reporting stays on Artportalen.

**Brief.** Same audience as the rest of the site, plus the jubilee: the club was
founded in 1986, and 2026 is its 40th year. The job: answer "what has been seen
here, when, and by whom" as well as Artportalen's own lists do, and tell the
kommun's 57 years of reports as a story.

**The one memorable thing: the jubilee band.** A Gran band with every year from
1970 as a bar of reports, in a pale tint of white, with **1986 and 2026 in Reflex**
and a sentence that states the totals ("Sedan klubben bildades 1986 har 77 000
fynd av 230 arter rapporterats i kommunen."). It is the home page's only figure,
its closing one at the foot of the page, and it opens `/obsar/40-ar`. Reflex keeps its one
meaning on Gran, a mark to look at; here it marks the two years the club counts from.

**Everything else is the notebook, quiet:**

- **Numbers go in sentences, not tiles.** "I år har 153 arter rapporterats, den
  senaste prutgås den 11 november." The big-number tile was rejected in Dagslistan
  for the same reason: the names are the content.
- **The årslista is a dated list.** Date in the margin, species in Alegreya, in the
  order they arrived. Markarydslistan is the same, with the year in the margin.
- **Charts are figures in the reading flow**, with a caption sentence that says what
  to see in them, so they read with no script and to a screen reader (the caption
  holds the finding, and the data is in the list beside it).
- **Colour in charts:** marks in Gran on white; a sequence from Is to Gran for
  heatmaps (cool water tones, one hue); where a chart points one mark out (this
  week, this year, today), the others take a mid tint (`ink.tint`) and that one full
  ink (`ink.mark`), since Linjalen; Markarydsgrön only for what the pointer is
  on, since green means "you can act on this"; Blyerts for axes and labels, Inter
  13 px, tabular figures, Swedish months. No legends where a label can sit on the line.
- **Interaction answers the reader:** tooltips, a year switcher, a play button on
  the league's race, and a bird's row in Flyttfåglarnas år opening its page. Nothing
  moves on load except the chart drawing itself in once, and not under
  `prefers-reduced-motion`. The 40-year bars have no zoom (2026-11-17): 57 bars fit,
  and a wheel or pinch zoom would take the page's scroll.
- **Names:** observers are named, as Artportalen names them (the user's call,
  2026-11-14). The league says it is counted from Artportalen's open data, so it can
  differ from Observatörsligan by protected sightings.
- **Source on every page:** "Källa: Artportalen, SLU Artdatabanken. Skyddsklassade
  fynd ingår inte." and when it was read.

**Grid (the user, same day: "unnecessarily tight for desktop… consistent… DRY").**
The first build held every list to the 38rem measure and left a third of the
container empty, with `md:pl-[7rem]` written out 39 times and four ad hoc widths.
The Obsar pages now use the site's own grid, and only through components
(`src/components/site/obsar/`), so a page carries no layout classes:

| Track | Width (from `md`) | Holds |
|---|---|---|
| Margin | 7rem | a date; a group's label (month, decade, day), sticky beside its register (`MarginGroup`) |
| Content | the rest of the container | figures, registers, paired sections (`Section`, `ObsarPair`) |
| Measure | 38rem, inside content | running text, ingresses, captions, tables (`Section measure`, `StatTable`) |

- **Registers** (`Register` + `Entry`) are long lists in columns, top to bottom then
  across, as the lokal register is: one on a phone, two from `sm`, three from `lg`.
  An entry is a short date or time, the species in Alegreya, then quieter lines.
- **Tables stay at the measure**: across 57rem a reader loses the row between a name
  and its number.
- **The home page's "Fynd i kommunen"** (in `BirdRow` since Spalterna) is a `RegisterSet` like the
  other bird sections ("Startsidan"). The jubilee band moved to the foot of the page, as its closing figure.

**How it is built.** Each figure's first paint is a plain SVG drawn by our own code
(`lib/charts/svg.ts`, a few hundred bytes, well under a millisecond). Apache ECharts
then draws over it on canvas for tooltips, zoom and the race: a plain script
(`obsar-chart.client.ts`, started when the figure nears the screen) for the figures,
and a `client:visible` island (`LeagueRace.tsx`) only for the race, which has state.
Since 2026-11-17 the figures and the maps ship no React. ECharts' own server rendering was
measured and rejected: 35–220 ms of CPU per chart and 1.4 MB of SVG for a heatmap,
on every request. The heatmaps have no SVG first paint; their caption carries the
finding. The home page ships the SVG only, no chart script. Below 480 px wide the
charts thin their labels and tighten their margins, and the boxes are 4:3 instead of
16:7.

**Reviewed in the browser (2026-11-14).** The two lines' end labels on the artkurva
collided where the curves converge, so only this year is labelled and the caption
names the other two. The heatmap's scale tops out at the 90th percentile, because one
record week left every other cell pale. A bare "2025" beside the year disclosure read
as a stray link, so neighbours read "Ligan 2025".

**Chart forms reviewed (2026-11-14, second pass).** Each figure checked against the
question its caption asks:

- **Artkurva:** the ten earlier years are a **band** (fewest to most, week by week)
  under a solid mean line, last year and this year. "Is this year unusual?" is then
  whether the dark line leaves the band, which a mean alone could not say.
- **Årets rytm:** each row is scaled to **its own busiest week**, so a species' season
  shows whatever its numbers; on one scale the tits' hundreds left the cuckoo pale.
  This replaces the 90th-percentile cap. The tooltip keeps the real count.
- **Arter och rapportörer:** two measures, so **two panels on one year axis** with a
  linked pointer, never two lines on one scale. Each panel is named on its axis.
- **Årstiderna** shows its scale (0–25 %), so a dark cell has a size.
- **Grid lines are solid hairlines.** Dashes mean a threshold: only the founding year's
  mark keeps them.
- **A figure with several lines has a key above it,** server-rendered (`ChartFigure`
  `legend`), so it reads before the script and without it.
- **Table twins:** the artkurva (by month) and the years behind the people panels sit in
  a "Visa …" disclosure under their figure (`TableTwin`), so every value can be read
  without a pointer. The heatmaps' twins are the registers beside them.
- The race honours `prefers-reduced-motion`: it still steps week by week, but bars jump
  instead of sliding.
- Kept as they were: the list's step line, the jubilee bars (ECharts 6's broken axis
  doesn't apply: there is no empty value range to cut) and the race.

## Notes for later passes

- ~~Larm (step 4) brings the first colour beyond green: rarity.~~ Done: a
  `--rarity` token (`oklch(0.536 0.191 29)`), taken from the app's
  `RarityScale` 0–1 (`#C42A20`); the dark equivalent is `#FF897D`. It is
  deliberately **not** `--destructive`, which means "this will break something".
  Spent on rarity levels 0–1 only.
- If the display lead ever feels too loud for a trivial post (e.g. "Inställt
  arbetsmöte"), consider an editor option "visa inte som huvudnyhet". Don't
  build it until it's needed.
