"use client"

import { useEffect, useRef } from "react"
import { usePrefersReducedMotion, useSeen } from "@/lib/dom/motion"

/**
 * Nombre animé une seule fois, à sa première apparition. La valeur exacte est
 * dans le HTML dès le départ et reste la seule lue par les lecteurs d'écran.
 */
export function AnimatedNumber({ value, locale }: { value: number; locale: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useSeen(ref)
  const reduced = usePrefersReducedMotion()
  const text = new Intl.NumberFormat(locale).format(value)

  useEffect(() => {
    const el = ref.current
    if (!el || !seen || reduced) return
    const nf = new Intl.NumberFormat(locale)
    const t0 = performance.now()
    let raf = requestAnimationFrame(function step(now) {
      const k = Math.min(1, (now - t0) / 900)
      el.textContent = nf.format(Math.round(value * (1 - (1 - k) ** 3)))
      if (k < 1) raf = requestAnimationFrame(step)
    })
    return () => {
      cancelAnimationFrame(raf)
      el.textContent = nf.format(value)
    }
  }, [seen, reduced, value, locale])

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true">{text}</span>
    </>
  )
}
