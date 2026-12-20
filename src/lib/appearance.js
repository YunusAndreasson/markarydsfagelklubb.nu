// Inlined before paint on public pages. No storage access is required to switch.
;(() => {
  const root = document.documentElement
  const media = window.matchMedia("(prefers-color-scheme: dark)")
  const toolbar = document.querySelector('meta[name="theme-color"]')
  const key = "mafk-theme"
  let preference = "system"

  function syncControls() {
    for (const select of document.querySelectorAll("select[data-appearance]")) {
      select.value = preference
    }
  }

  function apply() {
    const dark = preference === "system" ? media.matches : preference === "dark"
    const changed = root.classList.contains("dark") !== dark
    root.dataset.appearance = preference
    root.classList.toggle("dark", dark)
    toolbar.content = dark ? "#080b09" : "#ffffff"
    syncControls()
    if (changed) window.dispatchEvent(new Event("mafk-theme-change"))
  }

  function restore() {
    try {
      const value = localStorage.getItem(key)
      preference = value === "dark" || value === "light" ? value : "system"
    } catch {
      // Preserve the in-memory choice when storage is blocked.
    }
    apply()
  }

  restore()
  document.addEventListener("DOMContentLoaded", syncControls)
  document.addEventListener("change", (event) => {
    if (!event.target.matches("select[data-appearance]")) return
    preference = event.target.value
    apply()
    try {
      if (preference === "system") localStorage.removeItem(key)
      else localStorage.setItem(key, preference)
    } catch {
      // The current page still follows the selection.
    }
  })
  media.addEventListener("change", apply)
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) restore()
  })
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) restore()
  })
})()
