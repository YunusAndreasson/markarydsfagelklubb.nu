import type { ChartData } from "@/lib/charts/options"
import { currentInk } from "@/lib/charts/theme"
import { propsOf, whenVisible } from "@/lib/when-visible.client"

/**
 * The Obsar figures, drawn by ECharts over the server's SVG once each is near
 * the screen. `ChartFigure.astro` owns the box and the caption; this fills the
 * box and then marks it ready, which fades the SVG underneath. Nothing here can
 * reach the API or its key.
 */
export function mountObsarCharts(): void {
  for (const element of document.querySelectorAll<HTMLElement>("[data-obsar-chart]")) {
    const start = async () => {
      const chart = propsOf<ChartData>(element)
      if (chart) await draw(element, chart)
    }
    const button = element
      .closest("figure")
      ?.querySelector<HTMLButtonElement>("[data-obsar-activate]")
    if (button) {
      button.hidden = false
      button.addEventListener("click", async () => {
        button.disabled = true
        button.textContent = "Laddar diagram…"
        try {
          await start()
          button.textContent = "Interaktivt diagram aktiverat"
        } catch (error) {
          console.error("Could not load interactive chart", error)
          button.textContent = "Försök ladda diagrammet igen"
          button.disabled = false
        }
      })
    } else {
      whenVisible(element, start)
    }
  }
}

async function draw(element: HTMLElement, chart: ChartData): Promise<void> {
  const frame = element.closest<HTMLElement>("[data-chart]")
  // Loaded here, not at the top: ECharts stays out of every page's first load.
  const [{ init }, { buildOption, chartHref }] = await Promise.all([
    import("@/lib/charts/echarts-setup"),
    import("@/lib/charts/options"),
  ])
  const motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const instance = init(element, undefined, { renderer: "canvas" })
  let width = element.clientWidth
  let height = element.clientHeight
  let narrow = width < 480
  const redraw = () => {
    instance.setOption(buildOption(chart, false, narrow, currentInk()), { notMerge: true })
  }
  instance.setOption(buildOption(chart, motion, narrow, currentInk()))
  window.addEventListener("mafk-theme-change", redraw)
  // A bird's row or name opens its species page; the table under the figure
  // has the same links for a keyboard and a screen reader. On a touch screen a
  // tap is how a cell's tooltip opens, so there only the names navigate.
  const hovers = window.matchMedia("(hover: hover)").matches
  instance.on("click", (params) => {
    if (!hovers && params.componentType === "series") return
    const href = chartHref(chart, params)
    if (href) window.location.assign(href)
  })
  frame?.setAttribute("data-ready", "")
  // A phone turned sideways crosses the threshold: rebuild, don't just stretch.
  const resize = () => {
    const nextWidth = element.clientWidth
    const nextHeight = element.clientHeight
    if (nextWidth === 0 || nextHeight === 0 || (nextWidth === width && nextHeight === height))
      return
    width = nextWidth
    height = nextHeight
    const nextNarrow = width < 480
    if (nextNarrow !== narrow) {
      narrow = nextNarrow
      redraw()
    }
    instance.resize()
  }
  if (typeof ResizeObserver === "undefined") {
    window.addEventListener("resize", resize)
  } else {
    new ResizeObserver(resize).observe(element)
  }
}
