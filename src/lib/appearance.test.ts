// @vitest-environment happy-dom
import { expect, it, vi } from "vitest"
import appearance from "./appearance.js?raw"

it("applies the saved choice before paint and keeps both controls and the device in sync", () => {
  document.head.innerHTML = '<meta name="theme-color" content="#ffffff">'
  const root = document.documentElement
  const media = new EventTarget() as EventTarget & { matches: boolean }
  media.matches = true
  vi.spyOn(window, "matchMedia").mockReturnValue(media as MediaQueryList)
  localStorage.setItem("mafk-theme", "light")
  const changed = vi.fn()
  window.addEventListener("mafk-theme-change", changed)
  // Run exactly the script that Astro inlines, before the header exists.
  new Function(appearance)()
  expect(root.dataset.appearance).toBe("light")
  expect(root.classList.contains("dark")).toBe(false)
  document.body.innerHTML =
    '<select data-appearance><option value="system">System</option><option value="light">Ljust</option><option value="dark">Mörkt</option></select>'.repeat(
      2
    )
  document.dispatchEvent(new Event("DOMContentLoaded"))
  const [desktop, mobile] = document.querySelectorAll("select")
  expect(desktop?.value).toBe("light")
  if (!mobile) throw new Error("Missing mobile control")
  mobile.value = "system"
  mobile.dispatchEvent(new Event("change", { bubbles: true }))
  expect(localStorage.getItem("mafk-theme")).toBeNull()
  expect(root.classList.contains("dark")).toBe(true)
  expect(document.querySelector("meta")?.content).toBe("#080b09")
  expect(desktop?.value).toBe("system")
  media.matches = false
  media.dispatchEvent(new Event("change"))
  expect(root.classList.contains("dark")).toBe(false)
  expect(changed).toHaveBeenCalledTimes(2)
  localStorage.setItem("mafk-theme", "dark")
  window.dispatchEvent(new StorageEvent("storage", { key: "mafk-theme" }))
  expect(mobile.value).toBe("dark")
  expect(root.classList.contains("dark")).toBe(true)
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("blocked")
  })
  mobile.value = "light"
  mobile.dispatchEvent(new Event("change", { bubbles: true }))
  expect(root.classList.contains("dark")).toBe(false)
  vi.restoreAllMocks()
})
