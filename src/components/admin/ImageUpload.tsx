import { useEffect, useId, useRef, useState } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  type MediaFormat,
  type MediaImage,
  mediaObjectPath,
  mediaUrl,
  newStoragePrefix,
  SITE_MEDIA_BUCKET,
} from "@/lib/media"
import { listMedia } from "@/lib/media-library"
import { getSupabaseBrowserClient } from "@/lib/supabase-browser"
import { ACCEPTED_TYPES, ImagePrepareError, prepareImage } from "./image-variants"

export type UploadedImage = MediaImage & { id: number }

export type ImageUploadProps = {
  supabaseUrl: string
  supabasePublishableKey: string
  onUploaded: (image: UploadedImage) => void
  onCancel?: () => void
}

const CONTENT_TYPE: Record<MediaFormat, string> = { webp: "image/webp", jpeg: "image/jpeg" }

/**
 * Pick a photo, describe it, upload it. The variants go straight from the
 * browser to the site-media bucket with the admin's own session; storage RLS
 * lets only the administrator write there.
 *
 * Deliberately not a <form>: it sits inside the article form, and forms can't
 * nest. Its buttons are type="button".
 */
export function ImageUpload({
  supabaseUrl,
  supabasePublishableKey,
  onUploaded,
  onCancel,
}: ImageUploadProps) {
  const id = useId()
  const uploading = useRef(false)
  const [file, setFile] = useState<File | null>(null)
  const [alt, setAlt] = useState("")
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [library, setLibrary] = useState<Awaited<ReturnType<typeof listMedia>> | null>(null)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const libraryHeading = useRef<HTMLHeadingElement>(null)
  const busy = status !== null

  useEffect(() => {
    if (libraryOpen) libraryHeading.current?.focus()
  }, [libraryOpen])

  async function upload() {
    const description = alt.trim()
    if (!file || !description || uploading.current) return
    uploading.current = true
    setError(null)
    let supabase: ReturnType<typeof getSupabaseBrowserClient> | undefined
    const uploadedPaths: string[] = []
    let uploaded: UploadedImage

    try {
      setStatus("Förbereder bilden …")
      supabase = getSupabaseBrowserClient(supabaseUrl, supabasePublishableKey)
      const prepared = await prepareImage(file)
      const prefix = newStoragePrefix(new Date(), crypto.randomUUID())

      setStatus("Laddar upp bilden …")
      const bucket = supabase.storage.from(SITE_MEDIA_BUCKET)
      // Wait for every upload before rolling back, so a late success can't
      // create a file after cleanup has already finished.
      const results = await Promise.allSettled(
        prepared.variants.map(async (variant) => {
          const path = mediaObjectPath(prefix, variant.width, prepared.format)
          const { error: uploadError } = await bucket.upload(path, variant.blob, {
            contentType: CONTENT_TYPE[prepared.format],
            // The path is new for every upload, so the file never changes.
            cacheControl: "31536000",
            upsert: false,
          })
          if (uploadError) throw uploadError
          return path
        })
      )
      for (const result of results) {
        if (result.status === "fulfilled") uploadedPaths.push(result.value)
      }
      const failure = results.find((result) => result.status === "rejected")
      if (failure) throw failure.reason

      const { data, error: insertError } = await supabase
        .from("media")
        .insert({
          storage_prefix: prefix,
          format: prepared.format,
          widths: prepared.variants.map((variant) => variant.width),
          width: prepared.width,
          height: prepared.height,
          alt: description,
          bytes: prepared.bytes,
        })
        .select("id, storage_prefix, format, widths, width, height, alt")
        .single()
      if (insertError) throw insertError
      uploaded = { ...data, format: data.format as MediaFormat }
    } catch (caught) {
      // Roll back files whose upload was confirmed before the failure.
      if (supabase && uploadedPaths.length > 0) {
        try {
          const { error: cleanupError } = await supabase.storage
            .from(SITE_MEDIA_BUCKET)
            .remove(uploadedPaths)
          if (cleanupError) console.error("mafk-web: image cleanup failed", cleanupError)
        } catch (cleanupError) {
          console.error("mafk-web: image cleanup failed", cleanupError)
        }
      }
      console.error("mafk-web: image upload failed", caught)
      setError(
        caught instanceof ImagePrepareError
          ? caught.message
          : "Bilden kunde inte laddas upp. Kontrollera att du är inloggad och försök igen."
      )
      return
    } finally {
      uploading.current = false
      setStatus(null)
    }

    setFile(null)
    setAlt("")
    chooseImage(uploaded, true)
  }

  function chooseImage(image: UploadedImage, newlyUploaded = false) {
    try {
      onUploaded(image)
    } catch (caught) {
      // The media row is saved. Keep its files even if the caller cannot insert it.
      console.error("mafk-web: could not insert image", caught)
      setError(
        newlyUploaded
          ? "Bilden är uppladdad men kunde inte infogas. Välj den från bildbiblioteket."
          : "Bilden kunde inte infogas. Placera markören i texten och försök igen."
      )
    }
  }

  async function browseLibrary(before: number | null, after: number | null) {
    if (uploading.current) return
    uploading.current = true
    setLibraryOpen(true)
    setStatus("Hämtar bilder …")
    setError(null)
    try {
      const client = getSupabaseBrowserClient(supabaseUrl, supabasePublishableKey)
      const result = await listMedia(client, { before, after, limit: 24 })
      if (result.error) throw result.error
      setLibrary(result)
    } catch (caught) {
      console.error("mafk-web: could not read the image library", caught)
      setError("Bilderna kunde inte hämtas. Försök igen.")
    } finally {
      uploading.current = false
      setStatus(null)
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border p-4">
      <div hidden={libraryOpen}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor={`${id}-file`}>Bild</FieldLabel>
            <Input
              id={`${id}-file`}
              type="file"
              accept={ACCEPTED_TYPES}
              disabled={busy}
              onChange={(event) => setFile(event.currentTarget.files?.[0] ?? null)}
            />
            <FieldDescription>
              JPEG, PNG eller WebP. Stora bilder förminskas automatiskt.
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-alt`}>Vad visar bilden?</FieldLabel>
            <Input
              id={`${id}-alt`}
              value={alt}
              disabled={busy}
              onChange={(event) => setAlt(event.currentTarget.value)}
              onKeyDown={(event) => {
                // Enter would submit the form around the uploader and lose the file.
                if (event.key === "Enter") {
                  event.preventDefault()
                  if (file && alt.trim() && !busy) void upload()
                }
              }}
            />
            <FieldDescription>
              Läses upp för den som inte ser bilden. Till exempel: ”Strömstare på en sten i Lagan”.
            </FieldDescription>
          </Field>
        </FieldGroup>
      </div>

      {libraryOpen && (
        <h3 ref={libraryHeading} tabIndex={-1} className="text-sm font-medium">
          Bildbibliotek
        </h3>
      )}
      {libraryOpen &&
        library?.data &&
        (library.data.length === 0 ? (
          <p className="text-muted-foreground text-sm">Det finns inga bilder på den här sidan.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {library.data.map((image) => (
              <li key={image.id}>
                <button
                  type="button"
                  disabled={busy}
                  className="focus-strong hover:bg-muted grid w-full gap-1 rounded-md p-1 text-left"
                  onClick={() => chooseImage({ ...image, format: image.format as MediaFormat })}
                >
                  <img
                    src={mediaUrl(
                      image.storage_prefix,
                      Math.min(...image.widths),
                      image.format as MediaFormat
                    )}
                    width={image.width}
                    height={image.height}
                    alt=""
                    loading="lazy"
                    className="bg-muted aspect-4/3 w-full rounded object-cover"
                  />
                  <span className="line-clamp-2 text-sm">{image.alt || `Bild ${image.id}`}</span>
                </button>
              </li>
            ))}
          </ul>
        ))}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {!libraryOpen && (
          <Button
            type="button"
            disabled={busy || !file || !alt.trim()}
            onClick={upload}
            className="h-11"
          >
            Ladda upp
          </Button>
        )}
        {(!libraryOpen || !library?.data || library.data.length === 0) && (
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => void browseLibrary(null, null)}
          >
            {libraryOpen ? "Visa senaste bilderna" : "Välj från bildbiblioteket"}
          </Button>
        )}
        {libraryOpen && library?.newer != null && (
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => void browseLibrary(null, library.newer)}
          >
            Nyare bilder
          </Button>
        )}
        {libraryOpen && library?.older != null && (
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => void browseLibrary(library.older, null)}
          >
            Äldre bilder
          </Button>
        )}
        {libraryOpen && (
          <Button
            type="button"
            variant="ghost"
            disabled={busy}
            onClick={() => {
              setError(null)
              setLibraryOpen(false)
            }}
          >
            Till uppladdning
          </Button>
        )}
        {onCancel && (
          <Button type="button" variant="ghost" disabled={busy} onClick={onCancel} className="h-11">
            Avbryt
          </Button>
        )}
        {status && (
          <span role="status" className="text-muted-foreground text-sm">
            {status}
          </span>
        )}
      </div>
    </div>
  )
}
