import { expect, it, vi } from "vitest"
import { prepareImage } from "./image-variants"

it("reuses intermediate canvases without changing variant dimensions or resize steps", async () => {
  const draws: number[][] = []
  const close = vi.fn()
  vi.stubGlobal("createImageBitmap", async () => ({ width: 6000, height: 4000, close }))
  vi.stubGlobal(
    "OffscreenCanvas",
    class {
      constructor(
        public width: number,
        public height: number
      ) {}

      getContext() {
        return {
          fillRect() {},
          drawImage: (source: { width: number }) => draws.push([source.width, this.width]),
        }
      }

      async convertToBlob({ type }: { type: string }) {
        return new Blob(["image"], { type })
      }
    }
  )
  try {
    const prepared = await prepareImage(new File(["source"], "bird.png"))
    expect(prepared.format).toBe("webp")
    expect(prepared.variants.map(({ width, height }) => [width, height])).toEqual([
      [480, 320],
      [960, 640],
      [1600, 1067],
    ])
    expect(draws).toEqual([
      [6000, 3000],
      [3000, 1600],
      [3000, 1500],
      [1500, 960],
      [1500, 750],
      [750, 480],
    ])
    expect(close).toHaveBeenCalledOnce()
  } finally {
    vi.unstubAllGlobals()
  }
})
