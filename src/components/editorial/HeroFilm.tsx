"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

/**
 * Film d'ouverture, purement décoratif : muet, en boucle, posé sur l'affiche.
 * Il n'est ni chargé ni lancé si le visiteur réduit les animations ou les
 * données, et s'arrête hors de l'écran. Le bouton de pause reste prioritaire.
 */
export function HeroFilm({ src, pauseLabel, playLabel, children }: { src: string; pauseLabel: string; playLabel: string; children: ReactNode }) {
  const video = useRef<HTMLVideoElement>(null)
  const wanted = useRef(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const el = video.current
    if (!el) return
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)")
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
    wanted.current = !calm.matches && !saveData
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && wanted.current) el.play().catch(() => {})
      else el.pause()
    }, { threshold: 0.1 })
    io.observe(el)
    const onCalm = () => {
      if (!calm.matches) return
      wanted.current = false
      el.pause()
    }
    calm.addEventListener("change", onCalm)
    return () => {
      io.disconnect()
      calm.removeEventListener("change", onCalm)
    }
  }, [])

  const toggle = () => {
    const el = video.current
    if (!el) return
    wanted.current = el.paused
    if (el.paused) el.play().catch(() => {})
    else el.pause()
  }

  return (
    <>
      <div className="bx-film-media" aria-hidden="true">
        {children}
        <video
          ref={video}
          src={src}
          muted
          loop
          playsInline
          preload="none"
          tabIndex={-1}
          disablePictureInPicture
          style={{ opacity: playing ? 1 : undefined }}
          className="bx-film-video"
          data-started={playing || undefined}
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      </div>
      <button type="button" className="bx-round bx-film-toggle" onClick={toggle} aria-label={playing ? pauseLabel : playLabel}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
          {playing ? <path d="M4 2.5h2.6v11H4zM9.4 2.5H12v11H9.4z" /> : <path d="M4.5 2.2v11.6L13.2 8z" />}
        </svg>
      </button>
    </>
  )
}
