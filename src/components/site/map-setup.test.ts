// @vitest-environment happy-dom

import { expect, it, vi } from "vitest"
import { createSiteMap, type Leaflet } from "./map-setup"

it("keeps the fallback until a tile loads successfully", () => {
  const callbacks = new Map<string, () => void>()
  const tiles = {
    once: (name: string, callback: () => void) => callbacks.set(name, callback),
    addTo: vi.fn(),
  }
  const leaflet = {
    map: () => ({}),
    polygon: () => ({ addTo: vi.fn() }),
    tileLayer: () => tiles,
  } as unknown as Leaflet
  const container = document.createElement("div")
  createSiteMap(leaflet, container, { trackResize: false })
  callbacks.get("tileerror")?.()
  expect(container.hasAttribute("data-map-ready")).toBe(false)
  callbacks.get("tileload")?.()
  expect(container.hasAttribute("data-map-ready")).toBe(true)
})
