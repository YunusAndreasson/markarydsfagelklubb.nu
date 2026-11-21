// @vitest-environment happy-dom

import { act, createElement } from "react"
import { createRoot } from "react-dom/client"
import { expect, it, vi } from "vitest"
import { listMedia } from "@/lib/media-library"
import { getSupabaseBrowserClient } from "@/lib/supabase-browser"
import { ImageUpload } from "./ImageUpload"
import { prepareImage } from "./image-variants"

vi.mock("@/lib/media-library", () => ({ listMedia: vi.fn() }))
vi.mock("@/lib/supabase-browser", () => ({ getSupabaseBrowserClient: vi.fn() }))
vi.mock("./image-variants", async (original) => ({
  ...(await original<typeof import("./image-variants")>()),
  prepareImage: vi.fn(),
}))

const image = (id: number, alt: string) => ({
  id,
  alt,
  storage_prefix: `2026/11/${id}`,
  format: "webp",
  widths: [480],
  width: 480,
  height: 320,
  bytes: 1500,
  created_at: "2026-11-21T10:00:00Z",
})

it("waits for every upload before cleaning up after one variant fails", async () => {
  const late = Promise.withResolvers<{ error: null }>()
  const upload = vi
    .fn()
    .mockResolvedValueOnce({ error: new Error("Upload failed") })
    .mockReturnValueOnce(late.promise)
  const remove = vi.fn().mockResolvedValue({ error: null })
  const insert = vi.fn()
  vi.mocked(getSupabaseBrowserClient).mockReturnValue({
    storage: { from: () => ({ upload, remove }) },
    from: insert,
  } as unknown as ReturnType<typeof getSupabaseBrowserClient>)
  const blob = new Blob(["image"])
  vi.mocked(prepareImage).mockResolvedValue({
    format: "webp",
    variants: [
      { width: 480, height: 320, blob },
      { width: 960, height: 640, blob },
    ],
    width: 960,
    height: 640,
    bytes: 10,
  })
  const log = vi.spyOn(console, "error").mockImplementation(() => {})
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  const host = document.body.appendChild(document.createElement("div"))
  const root = createRoot(host)
  try {
    await act(async () =>
      root.render(
        createElement(ImageUpload, {
          supabaseUrl: "https://example.test",
          supabasePublishableKey: "test-key",
          onUploaded: vi.fn(),
        })
      )
    )
    const file = host.querySelector<HTMLInputElement>('input[type="file"]')
    const alt = host.querySelector<HTMLInputElement>('input:not([type="file"])')
    if (!file || !alt) throw new Error("Missing upload inputs")
    await act(async () => {
      Object.defineProperty(file, "files", { value: [new File(["image"], "bird.png")] })
      file.dispatchEvent(new Event("change", { bubbles: true }))
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(
        alt,
        "Havsörn"
      )
      alt.dispatchEvent(new Event("input", { bubbles: true }))
    })
    const button = [...host.querySelectorAll("button")].find(
      (node) => node.textContent === "Ladda upp"
    )
    expect(button?.disabled).toBe(false)
    await act(async () => button?.click())
    expect(upload).toHaveBeenCalledTimes(2)
    expect(remove).not.toHaveBeenCalled()
    await act(async () => late.resolve({ error: null }))
    expect(remove).toHaveBeenCalledExactlyOnceWith([upload.mock.calls[1][0]])
    expect(insert).not.toHaveBeenCalled()
    expect(host.textContent).toContain("Bilden kunde inte laddas upp")
  } finally {
    await act(async () => root.unmount())
    host.remove()
    log.mockRestore()
    vi.unstubAllGlobals()
  }
})

it("only loads the library on request and selects an older image without uploading it", async () => {
  const first = image(2, "Storskrake")
  const older = image(1, "Havsörn")
  const read = vi.mocked(listMedia)
  read
    .mockResolvedValueOnce({ data: [first], error: null, older: 2, newer: null })
    .mockResolvedValueOnce({ data: [older], error: null, older: null, newer: 1 })
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  const onUploaded = vi.fn()
  const host = document.createElement("div")
  document.body.appendChild(host)
  const root = createRoot(host)
  const click = async (label: string) => {
    const button = [...host.querySelectorAll("button")].find(
      (entry) => entry.textContent?.trim() === label
    )
    if (!button) throw new Error(`Missing button: ${label}`)
    await act(async () => button.click())
  }

  try {
    await act(async () =>
      root.render(
        createElement(ImageUpload, {
          supabaseUrl: "https://example.test",
          supabasePublishableKey: "test-key",
          onUploaded,
        })
      )
    )
    expect(read).not.toHaveBeenCalled()
    await click("Välj från bildbiblioteket")
    expect(document.activeElement?.textContent?.trim()).toBe("Bildbibliotek")
    expect(read.mock.calls[0]?.[1]).toEqual({ before: null, after: null, limit: 24 })
    await click("Äldre bilder")
    expect(read.mock.calls[1]?.[1]).toEqual({ before: 2, after: null, limit: 24 })
    await click("Havsörn")
    expect(onUploaded).toHaveBeenCalledExactlyOnceWith(older)
  } finally {
    await act(async () => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  }
})
