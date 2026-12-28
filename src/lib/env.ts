/**
 * Worker environment, parsed strictly.
 *
 * Pure on purpose — `worker-env.ts` feeds it `cloudflare:workers`, the tests
 * feed it plain objects. A missing value is reported, never defaulted: a
 * `SECRET || publishable` style fallback turns a startup failure into an
 * opaque permission error on every request, which is far harder to diagnose
 * than a loud 500.
 */
export type ServerEnv = {
  supabaseUrl: string
  supabasePublishableKey: string
}

export type ServerEnvResult = { ok: true; env: ServerEnv } | { ok: false; problems: string[] }

type EnvName =
  "SUPABASE_URL" | "SUPABASE_PUBLISHABLE_KEY" | "SUPABASE_SECRET_KEY" | "ARTPORTALEN_API_KEY"

/**
 * What the parsers read. Named here rather than taken from the generated
 * `Cloudflare.Env`, which calls every secret the config declares a string, also
 * where none is set.
 */
export type EnvSource = { readonly [Name in EnvName]?: unknown }

function readString(source: EnvSource, name: EnvName): string | null {
  const value = source[name]
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null
}

export function parseServerEnv(source: EnvSource): ServerEnvResult {
  const problems: string[] = []

  const supabaseUrl = readString(source, "SUPABASE_URL")
  if (!supabaseUrl) {
    problems.push("SUPABASE_URL is missing")
  } else if (!URL.canParse(supabaseUrl)) {
    problems.push("SUPABASE_URL is not a URL")
  }

  const supabasePublishableKey = readString(source, "SUPABASE_PUBLISHABLE_KEY")
  if (!supabasePublishableKey) {
    problems.push("SUPABASE_PUBLISHABLE_KEY is missing")
  } else if (supabasePublishableKey.startsWith("sb_secret_")) {
    // This value is handed to the browser. A secret key here would bypass RLS
    // for anyone who opened devtools — on a database the live app shares — so
    // refuse to start rather than serve it.
    problems.push(
      "SUPABASE_PUBLISHABLE_KEY holds a secret key (sb_secret_*), which must never reach the browser"
    )
  }

  if (problems.length > 0 || !supabaseUrl || !supabasePublishableKey) {
    return { ok: false, problems }
  }
  return { ok: true, env: { supabaseUrl, supabasePublishableKey } }
}

export type AlertsEnv = {
  supabaseUrl: string
  /**
   * An `sb_secret_*` key. It bypasses RLS on the database the live app shares,
   * so it belongs to the Worker and to `/larm*` alone — see
   * `supabase-secret.ts` and the scope test beside it.
   */
  supabaseSecretKey: string
}

export type AlertsEnvResult = { ok: true; env: AlertsEnv } | { ok: false; problems: string[] }

/**
 * The larm feed's environment, parsed apart from `parseServerEnv` on purpose.
 *
 * Required there, a missing secret would 500 the whole site, and nobody could
 * run `pnpm dev` on the articles without a production key. Optional there
 * would mean defaulting a missing value, which this file exists to refuse. So
 * it is a second parser with a second failure, and only `/larm*` answers 503.
 */
export function parseAlertsEnv(source: EnvSource): AlertsEnvResult {
  const problems: string[] = []

  const supabaseUrl = readString(source, "SUPABASE_URL")
  if (!supabaseUrl) {
    problems.push("SUPABASE_URL is missing")
  } else if (!URL.canParse(supabaseUrl)) {
    problems.push("SUPABASE_URL is not a URL")
  }

  const supabaseSecretKey = readString(source, "SUPABASE_SECRET_KEY")
  if (!supabaseSecretKey) {
    problems.push("SUPABASE_SECRET_KEY is missing")
  } else if (!supabaseSecretKey.startsWith("sb_secret_")) {
    // The mirror of the guard above, and the one that saves an afternoon: a
    // publishable key here doesn't error. RLS applies, every larm query comes
    // back empty, and the site quietly reports "inga larm" instead of a
    // misconfiguration.
    problems.push("SUPABASE_SECRET_KEY is not a secret key (sb_secret_*)")
  }

  if (problems.length > 0 || !supabaseUrl || !supabaseSecretKey) {
    return { ok: false, problems }
  }
  return { ok: true, env: { supabaseUrl, supabaseSecretKey } }
}

export type ArtportalenEnv = {
  /**
   * The personal subscription key for SLU's Species Observation System. Only
   * the scheduled jobs use it, through `artportalen/client.ts`; no page or
   * island can reach it (`artportalen-key-scope.test.ts`).
   */
  apiKey: string
}

export type ArtportalenEnvResult =
  { ok: true; env: ArtportalenEnv } | { ok: false; problems: string[] }

/** Parsed apart from the rest, so a missing key stops the statistics jobs and nothing else. */
export function parseArtportalenEnv(source: EnvSource): ArtportalenEnvResult {
  const apiKey = readString(source, "ARTPORTALEN_API_KEY")
  if (!apiKey) return { ok: false, problems: ["ARTPORTALEN_API_KEY is missing"] }
  return { ok: true, env: { apiKey } }
}
