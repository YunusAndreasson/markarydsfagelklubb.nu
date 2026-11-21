// @vitest-environment happy-dom

import { act, createElement } from "react"
import { createRoot } from "react-dom/client"
import { expect, it, vi } from "vitest"
import { init } from "@/lib/charts/echarts-bar"
import LeagueRace from "./LeagueRace"

vi.mock("@/lib/charts/echarts-bar", () => ({ init: vi.fn() }))

it("plays through the final frame and works without ResizeObserver", async () => {
  vi.stubEnv("SSR", false)
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  vi.stubGlobal("ResizeObserver", undefined)
  const chart = { setOption: vi.fn(), resize: vi.fn(), dispose: vi.fn() }
  vi.mocked(init).mockReturnValue(chart as unknown as ReturnType<typeof init>)
  const host = document.body.appendChild(document.createElement("div"))
  const root = createRoot(host)
  try {
    await act(async () => {
      root.render(
        createElement(LeagueRace, {
          year: 2026,
          frames: ["2026-01-07", "2026-01-14", "2026-01-16"],
          runners: [{ name: "Karin", counts: [1, 3, 4] }],
        })
      )
    })
    await act(async () => vi.dynamicImportSettled())
    const button = host.querySelector("button")
    const slider = host.querySelector("input")
    expect(button?.disabled).toBe(false)
    expect(slider?.value).toBe("2")
    window.dispatchEvent(new Event("resize"))
    expect(chart.resize).toHaveBeenCalledOnce()

    vi.useFakeTimers()
    await act(async () => button?.click())
    expect(slider?.value).toBe("0")
    await act(async () => vi.advanceTimersByTime(500))
    expect(slider?.value).toBe("1")
    await act(async () => vi.advanceTimersByTime(500))
    expect(slider?.value).toBe("2")
    expect(button?.textContent).toContain("Spela upp")
    expect(chart.setOption).toHaveBeenLastCalledWith({
      yAxis: { data: ["Karin"] },
      series: [{ data: [4] }],
    })
  } finally {
    await act(async () => root.unmount())
    host.remove()
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  }
  window.dispatchEvent(new Event("resize"))
  expect(chart.resize).toHaveBeenCalledOnce()
  expect(chart.dispose).toHaveBeenCalledOnce()
})
