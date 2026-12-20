// @vitest-environment happy-dom

import { expect, it, vi } from "vitest"
import { init } from "@/lib/charts/echarts-setup"
import { buildOption } from "@/lib/charts/options"
import { darkInk, lightInk } from "@/lib/charts/theme"
import { whenVisible } from "@/lib/when-visible.client"
import { mountObsarCharts } from "./obsar-chart.client"

vi.mock("@/lib/charts/echarts-setup", () => ({ init: vi.fn() }))
vi.mock("@/lib/charts/options", () => ({ buildOption: vi.fn(), chartHref: vi.fn() }))
vi.mock("@/lib/when-visible.client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/when-visible.client")>()),
  whenVisible: vi.fn(),
}))

it("loads an on-demand chart only when its activation button is clicked", async () => {
  vi.clearAllMocks()
  const figure = document.createElement("figure")
  figure.innerHTML = `<div data-chart><div data-obsar-chart data-props='{"kind":"artkurva","data":{}}'></div></div>`
  const button = document.createElement("button")
  button.hidden = true
  button.dataset.obsarActivate = ""
  figure.appendChild(button)
  document.body.appendChild(figure)
  const instance = { setOption: vi.fn(), resize: vi.fn(), on: vi.fn() }
  vi.mocked(init).mockReturnValue(instance as unknown as ReturnType<typeof init>)
  try {
    mountObsarCharts()
    expect(whenVisible).not.toHaveBeenCalled()
    expect(init).not.toHaveBeenCalled()
    expect(button.hidden).toBe(false)
    button.click()
    await vi.waitFor(() => expect(instance.setOption).toHaveBeenCalledOnce())
    expect(figure.querySelector("[data-chart]")?.hasAttribute("data-ready")).toBe(true)
    expect(button.disabled).toBe(true)
  } finally {
    figure.remove()
    vi.clearAllMocks()
  }
})

it("draws only when visible and resizes only when the chart dimensions actually change", async () => {
  const figure = document.createElement("figure")
  figure.dataset.chart = ""
  const chart = document.createElement("div")
  chart.dataset.obsarChart = ""
  figure.appendChild(chart)
  document.body.appendChild(figure)
  let width = 500
  Object.defineProperties(chart, {
    clientWidth: { get: () => width },
    clientHeight: { value: 300 },
  })
  let resize = () => {}
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resize = callback
      }
      observe() {}
    }
  )
  const instance = { setOption: vi.fn(), resize: vi.fn(), on: vi.fn() }
  vi.mocked(init).mockReturnValue(instance as unknown as ReturnType<typeof init>)
  try {
    mountObsarCharts()
    expect(init).not.toHaveBeenCalled()
    chart.dataset.props = JSON.stringify({ kind: "phenology", data: { species: [] } })
    await vi.mocked(whenVisible).mock.calls[0]?.[1]()
    expect(figure.hasAttribute("data-ready")).toBe(true)
    resize()
    expect(instance.resize).not.toHaveBeenCalled()
    width = 460
    resize()
    expect(buildOption).toHaveBeenLastCalledWith(expect.anything(), false, true, lightInk)
    document.documentElement.classList.add("dark")
    window.dispatchEvent(new Event("mafk-theme-change"))
    expect(buildOption).toHaveBeenLastCalledWith(expect.anything(), false, true, darkInk)
    expect(instance.setOption).toHaveBeenCalledTimes(3)
    expect(instance.resize).toHaveBeenCalledOnce()
  } finally {
    figure.remove()
    document.documentElement.classList.remove("dark")
    vi.unstubAllGlobals()
  }
})
