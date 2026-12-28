import { bindings, defineConfig, triggers } from "cf/config"

// The SOURCE OF TRUTH for the Worker's settings: anything configured in the
// Cloudflare dashboard stops applying on the next deploy. Both `cf` and the build
// (@astrojs/cloudflare's Vite plugin) read it, and `cf workers types` makes `Env`
// from it.
export default defineConfig({
  worker: {
    // Takes over the Worker of the retired TanStack app (../mafk). Its
    // workers.dev URL stays in the shared Supabase project's redirect allow list;
    // the auth `site_url` is https://markarydsfagelklubb.nu since 2026-11-15.
    name: "mafk-web",

    // Our own entry: the adapter's request handler plus the `scheduled` handler
    // that reads Artportalen into KV. It replaced the adapter's
    // `@astrojs/cloudflare/entrypoints/server` in step 10.
    entrypoint: "./src/worker.ts",

    // Must be >= 2025-04-01 so navigation requests can skip the Worker when a
    // static asset matches, and no later than the installed workerd build.
    compatibilityDate: "2026-09-18",
    compatibilityFlags: ["nodejs_compat", "enable_request_signal"],

    observability: {
      enabled: true,
      logs: { enabled: true, headSamplingRate: 1 },
      traces: { enabled: true, headSamplingRate: 0.05 },
    },

    // The site's address since the launch (step 9, 2026-11-15). Custom domains:
    // Cloudflare makes the DNS records and the certificate, and the zone
    // (Cloudflare DNS since 2026-11-15) must have no other A/AAAA/CNAME at these
    // names. www answers too, and the middleware 301s it to the apex
    // (src/lib/canonical-host.ts).
    domains: ["markarydsfagelklubb.nu", "www.markarydsfagelklubb.nu"],

    // workers.dev stays on for the deploy's smoke test of /api/health and as the
    // Supabase auth site_url's old host; every page there 301s to the apex.
    // Per-version preview URLs are off — nothing uses them (production ships
    // with `pnpm ship`), and each would be another public copy of the site.
    workersDev: true,
    previewUrls: false,

    assets: {
      // Astro emits a real 404.html. This is the SSG mode — NOT
      // "single-page-application", which would 200 every unmatched path.
      notFoundHandling: "404-page",

      // ARRAY form on purpose. `runWorkerFirst: true` would also route the
      // scripts, styles and fonts through the Worker, burning the free-tier
      // invocation budget on files that never change.
      //
      // Every page is server-rendered from the database since step 3
      // (docs/roadmap.md, D4), so every path runs the Worker first, except the
      // static files, which stay free and unlimited. `!` patterns win over the
      // rest, regardless of order (at most 100 entries). A new file in public/
      // needs an exclusion here (static-files.test.ts).
      //
      // The prerendered 404 needs no exclusion: the adapter serves it from the
      // assets when no route matches.
      //
      // `astro dev` applies this list too, so "/*" would send Vite's own files to
      // the Worker, where they 404: no CSS, fonts, images or islands in dev. The
      // last four exclusions are for those; no built page lives under them.
      runWorkerFirst: [
        "/*",
        "!/_astro/*",
        "!/robots.txt",
        "!/llms.txt",
        "!/@*",
        "!/src/*",
        "!/node_modules/*",
        "!/.astro/*",
      ],
    },

    env: {
      ASSETS: bindings.assets(),

      // The kommun's bird statistics from Artportalen (docs/roadmap.md, step 10).
      // Written only by the cron jobs below, read by the /obsar pages and the home
      // page. The id is production's namespace, `mafk-web-obsar`; locally it only
      // names the one `pnpm obsar:seed` fills.
      OBSAR: bindings.kv({ id: "c6aea0cc4c9d44029edcfcfa181c4875" }),

      // Both values are public by design: the publishable key ships to the browser
      // and Postgres RLS is the security boundary. Keeping them here (not as
      // secrets) means a build-time prerender needs no CI secret, and there is one
      // source of truth for local, preview and production. `src/lib/env.ts` refuses
      // to start if a `sb_secret_*` key ever lands in the publishable slot.
      SUPABASE_URL: bindings.text("https://zgnmajovyqibgxlcomvb.supabase.co"),
      SUPABASE_PUBLISHABLE_KEY: bindings.text("sb_publishable_S96c9usYadiz4ryo1zEK4Q_SOmsVyVG"),

      // Names only, never values. Production's are set with
      // `cf workers secrets update <NAME> --worker mafk-web`, and a deploy fails if
      // one is missing there; local ones go in .dev.vars (see .dev.vars.example). A
      // secret that isn't declared here never reaches the local Worker.
      // The larm feed's key, which bypasses RLS (docs/shared-database.md).
      SUPABASE_SECRET_KEY: bindings.secret(),
      // The statistics jobs' key.
      ARTPORTALEN_API_KEY: bindings.secret(),
    },

    // Must match FAST_CRON and NIGHTLY_CRON in src/lib/artportalen/jobs.ts.
    // Every half hour: the newest sightings and this year (about six SOS calls).
    // 03:17 UTC: the all-time list and eight past years, so all of history
    // refreshes about once a week within SOS's rate limit.
    triggers: [
      triggers.scheduled({ schedule: "*/30 * * * *" }),
      triggers.scheduled({ schedule: "17 3 * * *" }),
    ],
  },
})
