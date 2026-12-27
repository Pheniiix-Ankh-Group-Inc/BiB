"use client"

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react"

const QUERY = "(prefers-reduced-motion: reduce)"
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}

/** Préférence « mouvement réduit » (true côté serveur : aucune animation par défaut). */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => true)
}

/** Vrai quand l'élément est à l'écran et l'onglet visible : sert à couper toute boucle d'animation. */
export function useOnScreen(ref: RefObject<Element | null>, rootMargin = "0px"): boolean {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    let near = false
    const sync = () => setOn(near && !document.hidden)
    const io = new IntersectionObserver((entries) => {
      near = entries[entries.length - 1].isIntersecting
      sync()
    }, { rootMargin })
    io.observe(el)
    document.addEventListener("visibilitychange", sync)
    return () => {
      io.disconnect()
      document.removeEventListener("visibilitychange", sync)
    }
  }, [ref, rootMargin])
  return on
}

/** Devient vrai à la première apparition, puis le reste. */
export function useSeen(ref: RefObject<Element | null>): boolean {
  const on = useOnScreen(ref, "0px 0px -12% 0px")
  const [seen, setSeen] = useState(false)
  if (on && !seen) setSeen(true)
  return seen
}

/** Taille d'un élément (ResizeObserver). */
export function useSize(ref: RefObject<HTMLElement | null>): { w: number; h: number } {
  const [size, setSize] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return size
}

/** Prépare un canvas net (densité plafonnée à 2) et renvoie son contexte. */
export function prepareCanvas(canvas: HTMLCanvasElement, w: number, h: number): CanvasRenderingContext2D | null {
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr)
  if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr)
  const ctx = canvas.getContext("2d")
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
  return ctx
}

/** Dernière valeur connue d'une prop, lisible dans une boucle d'animation. */
export function useLatest<T>(value: T): RefObject<T> {
  const ref = useRef(value)
  useEffect(() => {
    ref.current = value
  })
  return ref
}
