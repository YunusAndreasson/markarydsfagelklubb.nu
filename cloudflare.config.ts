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
      // No `notFoundHandling`: Cloudflare would then answer a missing file itself,
      // with the caching of its address, so a browser that asked for an /_astro/
      // file while a deploy spread kept it as missing for a year. Without it, every
      // address that isn't a file runs the Worker, which answers with the 404.
      //
      // Files are answered first and never run the Worker, so they stay free and
      // unlimited. Pages are server-rendered (docs/roadmap.md, D4) and aren't files,
      // except the prerendered ones. Those are listed here, so that they too get the
      // Worker's redirect from www and http. No `!` patterns: a missing file under
      // one never reaches the Worker. static-files.test.ts checks all of this.
      runWorkerFirst: ["/404*", "/500*", "/om-foreningen/*"],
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
