import { lazy, Suspense } from "react"
import { Button } from "@/components/ui/button"
import type { ImageUploadProps } from "./ImageUpload"

const ImageUpload = lazy(async () => {
  try {
    const { ImageUpload } = await import("./ImageUpload")
    return { default: ImageUpload }
  } catch (error) {
    console.error("mafk-web: could not load the image picker", error)
    return { default: ImageUploadUnavailable }
  }
})

function ImageUploadUnavailable({ onCancel }: ImageUploadProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p role="alert">Bildväljaren kunde inte öppnas. Spara dina ändringar och ladda om sidan.</p>
      {onCancel && (
        <Button type="button" variant="outline" onClick={onCancel}>
          Stäng
        </Button>
      )}
    </div>
  )
}

export function DeferredImageUpload(props: ImageUploadProps) {
  return (
    <Suspense fallback={<p role="status">Öppnar bildväljaren …</p>}>
      <ImageUpload {...props} />
    </Suspense>
  )
}
