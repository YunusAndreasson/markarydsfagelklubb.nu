import { stockholmIsoDate } from "./stockholm-time"

/**
 * Where an event stands today, so a member doesn't have to work it out from the
 * date. Days are Stockholm days, and an end on a later day includes that day: an
 * all-day event stores its last day as that day's midnight, so Smålandsrallyt
 * "31/10 – 1/11" is still on all through the Sunday.
 */
export type EventStatus = "past" | "today" | "ongoing" | "upcoming"

type Timed = { starts_at: string; ends_at: string | null }

export function eventStatus(event: Timed, now: Date): EventStatus {
  return statusOnDay(event, stockholmIsoDate(now))
}

function statusOnDay(event: Timed, today: string): EventStatus {
  const first = stockholmIsoDate(event.starts_at)
  if (today < first) return "upcoming"
  if (today === first) return "today"
  return event.ends_at && today <= stockholmIsoDate(event.ends_at) ? "ongoing" : "past"
}

/** The word the programme prints for an event happening now, or null. */
export function eventStatusLabel(status: EventStatus): string | null {
  if (status === "today") return "I dag"
  return status === "ongoing" ? "Pågår" : null
}

/** A `date` column as an instant inside that Stockholm day. */
export const deadlineInstant = (deadline: string) => `${deadline}T12:00:00Z`

/** A sign-up holds through its last day, and not past the event itself. */
export function signupOpen(event: Timed & { signup_deadline: string | null }, now: Date): boolean {
  const today = stockholmIsoDate(now)
  if (event.signup_deadline && today > event.signup_deadline) return false
  return statusOnDay(event, today) !== "past"
}

/** "070-174 06 50" as a `tel:` link, or null when there are no digits to dial. */
export function telHref(phone: string): string | null {
  const digits = phone.replace(/[^\d+]/g, "")
  return digits ? `tel:${digits}` : null
}

/**
 * The summary without a closing sentence that only repeats the signup deadline
 * ("… 2026. Föranmälan senast 24 november."), where the page shows that deadline
 * on its own line. Only a last sentence goes, so an abbreviation inside the text
 * ("kl. 18.30", "tis. 24/11") can never cut it in two. Feeds and search keep the
 * whole summary: there it stands alone.
 */
export function summaryBesideDeadline(summary: string, hasDeadline: boolean): string {
  if (!hasDeadline) return summary
  return summary
    .replace(/(^|[.!?]\s+)(?:för)?anmälan\s+(?:senast|före|innan)\b[^.!?]*[.!?]?\s*$/iu, "$1")
    .trim()
}
