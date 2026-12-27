"use client"

import { useRef, useState } from "react"
import type { SobTrendPoint } from "@/lib/sob/load"
import { useSize } from "@/lib/dom/motion"

interface Labels {
  metric: string
  empty: string
  table: string
  date: string
  scope: string
  /** Texte contenant « {n} » : début réel de l'axe vertical. */
  axis: string
}

/**
 * Série réelle d'un indicateur, une observation par version publiée. Aucun
 * point interpolé ni estimé : avec moins de deux versions, seul le tableau
 * est affiché. Lecture au pointeur ou aux flèches du clavier.
 */
export function SobTrend({ points, locale, labels }: { points: SobTrendPoint[]; locale: string; labels: Labels }) {
  const frame = useRef<HTMLDivElement>(null)
  const { w } = useSize(frame)
  const [at, setAt] = useState<number | null>(null)
  const nf = new Intl.NumberFormat(locale)
  const df = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" })
  const day = (d: string) => df.format(new Date(`${d}T00:00:00Z`))
  if (points.length === 0) return <p className="bx-note">{labels.empty}</p>

  const W = Math.max(300, w || 1000)
  const H = W < 600 ? 260 : 380
  const P = { l: 58, r: 20, t: 22, b: 40 }
  const values = points.map((p) => p.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || Math.max(1, max * 0.1)
  const lo = Math.floor(Math.max(0, min - span * 0.15))
  const hi = Math.ceil(max + span * 0.15)
  const t0 = Date.parse(points[0].as_of_date)
  const t1 = Date.parse(points[points.length - 1].as_of_date)
  const x = (d: string) => (t1 === t0 ? P.l + (W - P.l - P.r) / 2 : P.l + ((Date.parse(d) - t0) / (t1 - t0)) * (W - P.l - P.r))
  const y = (v: number) => P.t + (1 - (v - lo) / (hi - lo)) * (H - P.t - P.b)
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(p.as_of_date).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ")
  const zone = `${path} L${x(points[points.length - 1].as_of_date).toFixed(1)},${H - P.b} L${x(points[0].as_of_date).toFixed(1)},${H - P.b} Z`
  const read = at === null ? null : points[at]

  const nearest = (clientX: number, el: Element) => {
    const r = el.getBoundingClientRect()
    const px = ((clientX - r.left) / r.width) * W
    let best = 0
    points.forEach((p, i) => {
      if (Math.abs(x(p.as_of_date) - px) < Math.abs(x(points[best].as_of_date) - px)) best = i
    })
    setAt(best)
  }

  const table = (
    <table className="sob-trend-table">
      <caption className="sr-only">{labels.metric}</caption>
      <thead><tr><th scope="col">{labels.date}</th><th scope="col">{labels.metric}</th></tr></thead>
      <tbody>
        {points.map((p) => <tr key={`${p.version}-${p.as_of_date}`}><td>{day(p.as_of_date)} · {p.version}</td><td>{nf.format(p.value)}</td></tr>)}
      </tbody>
    </table>
  )

  if (points.length < 2) {
    return (
      <div className="sob-trend">
        <p className="bx-note">{labels.empty}</p>
        {table}
      </div>
    )
  }

  return (
    <figure className="sob-trend">
      <div ref={frame}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={labels.metric}
          className="sob-trend-svg"
          tabIndex={0}
          onPointerMove={(e) => nearest(e.clientX, e.currentTarget)}
          onPointerDown={(e) => nearest(e.clientX, e.currentTarget)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setAt(null)}
          onFocus={() => setAt((v) => v ?? points.length - 1)}
          onKeyDown={(e) => {
            const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
            if (step === undefined) return
            e.preventDefault()
            setAt((v) => Math.max(0, Math.min(points.length - 1, (v ?? points.length - 1) + step)))
          }}
        >
          {[lo, (lo + hi) / 2, hi].map((v) => (
            <g key={v}>
              <line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} className="sob-trend-grid" />
              <text x={P.l - 10} y={y(v)} dy="0.32em" textAnchor="end" className="sob-trend-tick">{nf.format(Math.round(v))}</text>
            </g>
          ))}
          <path d={zone} className="sob-trend-zone" />
          <path d={path} className="sob-trend-line" />
          {read && <line className="sob-cursor" x1={x(read.as_of_date)} x2={x(read.as_of_date)} y1={P.t} y2={H - P.b} />}
          {points.map((p, i) => (
            <circle key={`${p.version}-${p.as_of_date}`} cx={x(p.as_of_date)} cy={y(p.value)} r={i === at ? 6.5 : 4} className="sob-trend-dot" />
          ))}
          <text x={P.l} y={H - 10} className="sob-trend-tick">{day(points[0].as_of_date)}</text>
          <text x={W - P.r} y={H - 10} textAnchor="end" className="sob-trend-tick">{day(points[points.length - 1].as_of_date)}</text>
        </svg>
      </div>
      <p className="sob-trend-read" aria-live="polite">
        {read ? <><b>{nf.format(read.value)}</b> {day(read.as_of_date)} · {read.version}</> : labels.scope}
      </p>
      <figcaption className="bx-meta">{lo > 0 && labels.axis.replace("{n}", nf.format(lo))}</figcaption>
      <details className="bx-table-toggle"><summary>{labels.table}</summary>{table}</details>
    </figure>
  )
}
