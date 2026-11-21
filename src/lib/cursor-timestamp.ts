const TIMESTAMP =
  /^([0-9]{4}-[0-9]{2}-[0-9]{2})T(?:[01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](?:\.[0-9]{1,6})?(?:Z|[+-](?:0[0-9]|1[0-5]):[0-5][0-9])$/

/** Validate the calendar date while preserving the original timestamp and its precision. */
export function isCursorTimestamp(value: string): boolean {
  const day = TIMESTAMP.exec(value)?.[1]
  if (!day || day.startsWith("0000-")) return false
  const date = new Date(`${day}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day
}
