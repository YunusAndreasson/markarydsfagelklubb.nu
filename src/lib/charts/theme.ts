// SVG, legends and species figures follow CSS even before hydration.
export const ink = {
  gran: "var(--plot)",
  black: "var(--foreground)",
  pencil: "var(--muted-foreground)",
  line: "var(--border)",
  tint: "var(--plot-tint)",
  mark: "var(--foreground)",
  band: "var(--plot-band)",
  reflex: "#F2C230",
  onGran: "rgba(255,255,255,0.55)",
}

// ECharts paints to canvas and needs literal colours. Keep the plot colours
// aligned with the CSS above. On dark paper, higher counts get lighter.
export const lightInk = {
  ...ink,
  gran: "#14302A",
  black: "#17201D",
  pencil: "#53605B",
  green: "#137D41",
  ice: "#EEF3F1",
  line: "#DDE5E1",
  paper: "#FFFFFF",
  popover: "#FFFFFF",
  tint: "#709789",
  mark: "#17201D",
  band: "rgba(201,218,211,0.6)",
  sequence: ["#EEF3F1", "#C9DAD3", "#8FB0A4", "#4F7A6C", "#14302A"],
}

export const darkInk = {
  ...ink,
  gran: "#B7DECE",
  black: "#F2F5F3",
  pencil: "#A3AFA8",
  green: "#42BD75",
  ice: "#202622",
  line: "#2A322D",
  paper: "#080B09",
  popover: "#191E1B",
  tint: "#608F80",
  mark: "#F2F5F3",
  band: "rgba(67,105,90,0.4)",
  sequence: ["#202622", "#314B41", "#527E6E", "#81AC9D", "#B7DECE"],
}

export function currentInk() {
  return document.documentElement.classList.contains("dark") ? darkInk : lightInk
}

export const fontSans = "'Inter Variable', system-ui, sans-serif"
export const fontDisplay = "'Alegreya Variable', Georgia, serif"

export const MONTHS_SHORT = [
  "jan",
  "feb",
  "mar",
  "apr",
  "maj",
  "jun",
  "jul",
  "aug",
  "sep",
  "okt",
  "nov",
  "dec",
] as const

const number = new Intl.NumberFormat("sv-SE")
/** "77 572": the Swedish thousands space. */
export function formatNumber(value: number): string {
  return number.format(value)
}
