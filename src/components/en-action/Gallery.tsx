"use client"

import { useRef, useState } from "react"
import type { MediaView } from "./types"

/**
 * Galerie : vignettes chargées en différé ; un clic ouvre la photo en grand
 * dans une boîte de dialogue native (focus retenu, fermeture par Échap ou
 * bouton, flèches gauche et droite pour parcourir).
 */
export function Gallery({ items, labels }: { items: { media: MediaView; caption: string }[]; labels: { close: string; previous: string; next: string } }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [current, setCurrent] = useState<number | null>(null)
  const open = (i: number) => {
    setCurrent(i)
    dialogRef.current?.showModal()
  }
  const step = (d: number) => setCurrent((c) => (c === null ? c : (c + d + items.length) % items.length))
  const item = current !== null ? items[current] : null

  return (
    <>
      <ul className="ed-gallery" style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {items.map(({ media, caption }, i) => (
          <li key={media.id}>
            <button
              type="button"
              onClick={() => open(i)}
              style={{ width: "100%" }}
              aria-label={media.alt || caption}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- fichiers Supabase Storage */}
              <img src={media.url} alt={media.alt} loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialogRef}
        onClose={() => setCurrent(null)}
        className="ed-dialog"
        aria-label={item ? item.media.alt || item.caption : undefined}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1)
          if (e.key === "ArrowRight") step(1)
        }}
      >
        {item && (
          <figure style={{ margin: 0 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- fichiers Supabase Storage */}
            <img src={item.media.url} alt={item.media.alt} style={{ display: "block", maxWidth: "100%", maxHeight: "80vh", margin: "0 auto" }} />
            <figcaption className="ed-muted" style={{ padding: "0.75rem 1rem" }}>
              {item.caption}
              {item.media.credit && <span> · © {item.media.credit}</span>}
            </figcaption>
          </figure>
        )}
        <form method="dialog" className="ed-dialog-tools">
          {items.length > 1 && (
            <>
              <button className="ed-btn ed-btn-line" type="button" onClick={() => step(-1)} aria-label={labels.previous}>←</button>
              <span className="ed-muted" aria-live="polite">{current === null ? "" : `${current + 1} / ${items.length}`}</span>
              <button className="ed-btn ed-btn-line" type="button" onClick={() => step(1)} aria-label={labels.next}>→</button>
            </>
          )}
          <button className="ed-btn ed-btn-line" type="submit">{labels.close}</button>
        </form>
      </dialog>
    </>
  )
}
