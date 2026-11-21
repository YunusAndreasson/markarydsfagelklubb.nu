import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "./database.types"

export async function listMedia(
  supabase: SupabaseClient<Database>,
  { before, after, limit }: { before: number | null; after: number | null; limit: number }
) {
  const ascending = after !== null && before === null
  let query = supabase
    .from("media")
    .select("id, storage_prefix, format, widths, width, height, alt, bytes, created_at")
  if (before !== null) query = query.lt("id", before)
  else if (after !== null) query = query.gt("id", after)
  const { data, error } = await query.order("id", { ascending }).limit(limit + 1)
  if (error) return { data: null, error, newer: null, older: null }

  const images = data.slice(0, limit)
  if (ascending) images.reverse()
  const more = data.length > limit
  return {
    data: images,
    error: null,
    newer: (ascending ? more : before !== null) ? (images[0]?.id ?? null) : null,
    older: (ascending ? after !== null : more) ? (images.at(-1)?.id ?? null) : null,
  }
}
