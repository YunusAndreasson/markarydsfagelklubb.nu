import releases from "@/data/app-changelog.json"

/**
 * What changed in the club's app, newest first. The file is written by the
 * release script (../assistant/scripts/release.py); never edit it by hand.
 */
export const APP_CHANGELOG: readonly { version: string; date: string; notes: string[] }[] = releases

export const APP_CHANGELOG_PATH = "/om-foreningen/appen-andringar"
