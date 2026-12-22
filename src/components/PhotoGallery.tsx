"use client"

import { useEffect, useRef, useState } from "react"
import type { GalleryPhoto } from "@/lib/content"

export function PhotoGallery({ photos }: { photos: GalleryPhoto[] }) {
  const [selected, setSelected] = useState<number | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (selected === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null)
      if (event.key === "ArrowRight") {
        setSelected((current) =>
          current === null ? current : (current + 1) % photos.length,
        )
      }
      if (event.key === "ArrowLeft") {
        setSelected((current) =>
          current === null ? current : (current - 1 + photos.length) % photos.length,
        )
      }
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    closeRef.current?.focus()
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener("keydown", onKey)
    }
  }, [photos.length, selected])

  if (photos.length === 0) {
    return (
      <section className="photo-gallery-empty">
        <p>Le fotografie vengono aggiunte dalla pagina Galleria nel CMS.</p>
      </section>
    )
  }

  const current = selected === null ? null : photos[selected]

  return (
    <>
      <section className="photo-gallery" aria-label="Galleria fotografica">
        <div className="photo-gallery-grid">
          {photos.map((photo, index) => (
            <button
              className={index % 7 === 0 || index % 7 === 5 ? "photo-tile photo-tile-wide" : "photo-tile"}
              key={`${photo.src}-${index}`}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={photo.alt ? `Apri ${photo.alt}` : `Apri fotografia ${index + 1}`}
            >
              <img src={photo.src} alt={photo.alt || ""} />
              <span>
                <small>{String(index + 1).padStart(2, "0")}</small>
                {photo.alt || "Fotografia"}
              </span>
            </button>
          ))}
        </div>
      </section>
      {current && selected !== null ? (
        <div
          className="photo-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={current.alt || "Fotografia"}
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelected(null)
          }}
        >
          <button
            ref={closeRef}
            className="photo-lightbox-close"
            type="button"
            aria-label="Chiudi"
            onClick={() => setSelected(null)}
          >
            ×
          </button>
          <figure className="photo-lightbox-stage" onClick={(event) => event.stopPropagation()}>
            <div className="photo-lightbox-frame">
              <img src={current.src} alt={current.alt || ""} />
              <button
                className="photo-lightbox-nav photo-lightbox-prev"
                type="button"
                aria-label="Fotografia precedente"
                onClick={() =>
                  setSelected((value) =>
                    value === null ? value : (value - 1 + photos.length) % photos.length,
                  )
                }
              >
                ←
              </button>
              <button
                className="photo-lightbox-nav photo-lightbox-next"
                type="button"
                aria-label="Fotografia successiva"
                onClick={() =>
                  setSelected((value) => (value === null ? value : (value + 1) % photos.length))
                }
              >
                →
              </button>
            </div>
            {current.alt ? <figcaption>{current.alt}</figcaption> : null}
          </figure>
        </div>
      ) : null}
    </>
  )
}
