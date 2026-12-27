"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import * as d3 from "d3"
import { RELIEF_BOXES, buildRelief, cellContour, type Relief, type ReliefPoint } from "@/lib/sob/relief"
import { loadLand, type LandFeature } from "@/lib/geo/land"
import { prepareCanvas, usePrefersReducedMotion, useSeen, useSize } from "@/lib/dom/motion"

export interface ReliefLabels {
  /** Nom accessible de la scène. */
  scene: string
  scale: string
  note: string
  empty: string
  table: string
  country: string
  metric: string
}

interface Props {
  points: ReliefPoint[]
  region: keyof typeof RELIEF_BOXES
  labels: ReliefLabels
  locale: string
  /** Nombre maximal de sommets nommés sur la scène. */
  named?: number
  selected?: string | null
  onSelect?: (id: string) => void
}

const ANGLE = -0.3
const TILT = 0.5
const LOW = d3.interpolateLab("#EEE7DA", "#C7A970")
const HIGH = d3.interpolateLab("#C7A970", "#6E511F")
const tone = (h: number) => d3.color(h < 0.5 ? LOW(h * 2) : HIGH(h * 2 - 1))!.rgb()

/** Projection oblique d'un nœud (u, v dans 0–1, h dans 0–1) vers l'écran. */
function projector(w: number, h: number, box: (typeof RELIEF_BOXES)["all"]) {
  const ratio = (box.east - box.west) / (box.north - box.south)
  const cos = Math.cos(ANGLE)
  const sin = Math.sin(ANGLE)
  // Emprise du plan de base dans les unités du modèle.
  const spanX = ratio * cos + Math.abs(sin)
  const spanY = (ratio * Math.abs(sin) + cos) * TILT
  const lift = 0.36
  const scale = Math.min((w * 0.94) / spanX, (h * 0.93) / (spanY + lift))
  const cy = h * 0.965 - (spanY * scale) / 2
  return (u: number, v: number, z: number): [number, number] => {
    const x = (u - 0.5) * ratio
    const y = v - 0.5
    return [w / 2 + (x * cos - y * sin) * scale, cy + (x * sin + y * cos) * TILT * scale - z * lift * scale]
  }
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number, relief: Relief, heights: Float32Array, land: LandFeature[], box: (typeof RELIEF_BOXES)["all"]) {
  const { nx, ny } = relief
  const at = projector(w, h, box)
  ctx.clearRect(0, 0, w, h)
  ctx.lineJoin = "round"

  // Socle minéral.
  const slab = 0.055
  const edge = [at(0, 0, 0), at(1, 0, 0), at(1, 1, 0), at(0, 1, 0)]
  const poly = (pts: [number, number][], fill: string) => {
    ctx.beginPath()
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.closePath()
    ctx.fillStyle = fill
    ctx.fill()
  }
  poly([at(0, 1, 0), at(1, 1, 0), at(1, 1, -slab), at(0, 1, -slab)], "#D3C9B7")
  poly([at(0, 0, 0), at(0, 1, 0), at(0, 1, -slab), at(0, 0, -slab)], "#C6BBA7")
  poly(edge, "#E9E2D5")

  // Terres : contours réels posés sur le plan.
  const toU = (lon: number) => (lon - box.west) / (box.east - box.west)
  const toV = (lat: number) => (box.north - lat) / (box.north - box.south)
  ctx.save()
  ctx.beginPath()
  edge.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
  ctx.clip()
  const flat = d3.geoTransform({
    point(lon, lat) {
      const [x, y] = at(toU(lon), toV(lat), 0)
      this.stream.point(x, y)
    },
  })
  const path = d3.geoPath(flat, ctx)
  ctx.beginPath()
  for (const f of land) path(f)
  ctx.fillStyle = "#F8F4EC"
  ctx.fill()
  ctx.strokeStyle = "rgba(94, 70, 25, 0.34)"
  ctx.lineWidth = 0.6
  ctx.stroke()
  ctx.restore()

  // Maillage du plan.
  ctx.beginPath()
  for (let i = 0; i < nx; i++) {
    ctx.moveTo(...at(i / (nx - 1), 0, 0))
    ctx.lineTo(...at(i / (nx - 1), 1, 0))
  }
  for (let j = 0; j < ny; j++) {
    ctx.moveTo(...at(0, j / (ny - 1), 0))
    ctx.lineTo(...at(1, j / (ny - 1), 0))
  }
  ctx.strokeStyle = "rgba(107, 102, 94, 0.13)"
  ctx.lineWidth = 0.5
  ctx.stroke()

  // Mailles soulevées, de la plus lointaine à la plus proche.
  const cells: { i: number; j: number; d: number }[] = []
  const H = (i: number, j: number) => heights[j * nx + i]
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      if (Math.max(H(i, j), H(i + 1, j), H(i + 1, j + 1), H(i, j + 1)) < 0.004) continue
      cells.push({ i, j, d: at(i / (nx - 1), j / (ny - 1), 0)[1] })
    }
  }
  cells.sort((a, b) => a.d - b.d)
  const LEVELS = [0.08, 0.16, 0.24, 0.32, 0.4, 0.48, 0.56, 0.64, 0.72, 0.8, 0.88, 0.96]
  for (const { i, j } of cells) {
    const tl = H(i, j), tr = H(i + 1, j), br = H(i + 1, j + 1), bl = H(i, j + 1)
    const p = (a: number, b: number, z: number) => at((i + a) / (nx - 1), (j + b) / (ny - 1), z)
    const [A, B, C, D] = [p(0, 0, tl), p(1, 0, tr), p(1, 1, br), p(0, 1, bl)]
    // Lumière mate venue de la gauche et du fond.
    const slopeX = (tr + br - tl - bl) / 2
    const slopeY = (bl + br - tl - tr) / 2
    const light = Math.max(0.62, Math.min(1.12, 0.98 + slopeX * 1.15 - slopeY * 0.55))
    const c = tone(Math.min(1, (tl + tr + br + bl) / 4))
    const k = (x: number) => Math.min(255, Math.round(x * light))
    const fill = `rgb(${k(c.r)},${k(c.g)},${k(c.b)})`
    ctx.beginPath()
    ctx.moveTo(...A)
    ctx.lineTo(...B)
    ctx.lineTo(...C)
    ctx.lineTo(...D)
    ctx.closePath()
    ctx.fillStyle = fill
    ctx.fill()
    ctx.strokeStyle = "rgba(94, 70, 25, 0.2)"
    ctx.lineWidth = 0.5
    ctx.stroke()
    ctx.beginPath()
    for (const level of LEVELS) {
      for (const [x1, y1, x2, y2] of cellContour(tl, tr, br, bl, level)) {
        ctx.moveTo(...p(x1, y1, level))
        ctx.lineTo(...p(x2, y2, level))
      }
    }
    ctx.strokeStyle = "rgba(58, 42, 12, 0.5)"
    ctx.lineWidth = 0.8
    ctx.stroke()
  }
}

/**
 * Relief minéral : chaque sommet est un pays, sa hauteur est proportionnelle à
 * la valeur publiée. Dessin sur canvas, sans boucle permanente ; les repères
 * sont de vrais boutons HTML et toutes les valeurs figurent dans le tableau.
 */
export function ReliefScene({ points, region, labels, locale, named = 7, selected = null, onSelect }: Props) {
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const shown = useRef<{ heights: Float32Array; key: string } | null>(null)
  const { w, h } = useSize(frame)
  const seen = useSeen(frame)
  const reduced = usePrefersReducedMotion()
  const [land, setLand] = useState<LandFeature[]>([])
  const [local, setLocal] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const nf = useMemo(() => new Intl.NumberFormat(locale), [locale])

  const box = RELIEF_BOXES[region]
  const small = w > 0 && w < 700
  const relief = useMemo(() => {
    const ratio = (box.east - box.west) / (box.north - box.south)
    const cells = small ? 900 : 1700
    const ny = Math.round(Math.sqrt(cells / ratio))
    return buildRelief(points, box, Math.round(ny * ratio), ny, small ? 1.3 : 1.7)
  }, [points, box, small])

  useEffect(() => {
    let live = true
    loadLand().then((f) => live && setLand(f)).catch(() => {})
    return () => {
      live = false
    }
  }, [])

  // Montée depuis le plan à la première apparition, puis transition entre valeurs.
  useEffect(() => {
    const el = canvas.current
    if (!el || !relief || w === 0 || h === 0) return
    const ctx = prepareCanvas(el, w, h)
    if (!ctx) return
    const key = `${region}:${relief.nx}x${relief.ny}`
    const target = relief.heights
    const from = shown.current?.key === key ? shown.current.heights : new Float32Array(target.length)
    if (!seen && !reduced) {
      draw(ctx, w, h, relief, from, land, box)
      return
    }
    const same = from.every((v, i) => v === target[i])
    if (reduced || same) {
      shown.current = { heights: target, key }
      draw(ctx, w, h, relief, target, land, box)
      return
    }
    let raf = 0
    const t0 = performance.now()
    const step = (now: number) => {
      const k = d3.easeCubicOut(Math.min(1, (now - t0) / 900))
      const mix = k === 1 ? target : target.map((v, i) => from[i] + (v - from[i]) * k)
      shown.current = { heights: mix, key }
      draw(ctx, w, h, relief, mix, land, box)
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [relief, w, h, land, seen, reduced, region, box])

  const current = onSelect ? selected : local
  const choose = (id: string) => (onSelect ? onSelect(id) : setLocal((v) => (v === id ? null : id)))

  // Repères : les plus hauts sommets, sans chevauchement, plus le pays choisi ou survolé.
  const marks = useMemo(() => {
    if (!relief || w === 0) return []
    const at = projector(w, h, box)
    const out: { id: string; label: string; value: number; x: number; y: number; right: boolean; x0: number; x1: number }[] = []
    const active = [current, hover]
    const ordered = [...relief.summits].sort((a, b) => Number(active.includes(b.id)) - Number(active.includes(a.id)))
    for (const s of ordered) {
      if (s.h <= 0 || (out.length >= (small ? 4 : named) && !active.includes(s.id))) continue
      const [x, y] = at(s.i / (relief.nx - 1), s.j / (relief.ny - 1), s.h)
      const right = x > w * 0.72
      // Emprise estimée du libellé, pour écarter ceux qui se recouvriraient.
      const width = Math.max(48, s.label.length * 7.6 + 18)
      const x0 = right ? x - width : x
      const x1 = right ? x : x + width
      const clash = out.some((o) => Math.abs(o.y - y) < 48 && x0 < o.x1 + 6 && x1 > o.x0 - 6)
        // Un nom ne s'écrit pas par-dessus un sommet plus haut.
        || relief.summits.some((o) => {
          if (o.h <= s.h || o.h < 0.1) return false
          const [ox, oy] = at(o.i / (relief.nx - 1), o.j / (relief.ny - 1), o.h)
          const base = at(o.i / (relief.nx - 1), o.j / (relief.ny - 1), 0)[1]
          return x0 < ox + 30 && x1 > ox - 30 && y > oy - 10 && y - 44 < base
        })
      if (clash && !active.includes(s.id)) continue
      out.push({ id: s.id, label: s.label, value: s.value, x, y, right, x0, x1 })
    }
    return out
  }, [relief, w, h, box, current, hover, small, named])

  const pointerPick = (e: React.PointerEvent | React.MouseEvent): string | null => {
    if (!relief || !frame.current) return null
    const r = frame.current.getBoundingClientRect()
    const at = projector(w, h, box)
    let best: { id: string; d: number } | null = null
    for (const s of relief.summits) {
      if (s.h <= 0) continue
      const [x, y] = at(s.i / (relief.nx - 1), s.j / (relief.ny - 1), s.h)
      const d = Math.hypot(e.clientX - r.left - x, e.clientY - r.top - y)
      if (d < 26 && (!best || d < best.d)) best = { id: s.id, d }
    }
    return best?.id ?? null
  }

  if (!relief) return <p className="bx-note">{labels.empty}</p>

  return (
    <figure className="bx-relief">
      <div
        ref={frame}
        className="bx-relief-stage"
        role="group"
        aria-label={labels.scene}
        onPointerMove={(e) => e.pointerType !== "touch" && setHover(pointerPick(e))}
        onPointerLeave={() => setHover(null)}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("button")) return
          const id = pointerPick(e)
          if (id) choose(id)
        }}
      >
        <canvas ref={canvas} aria-hidden="true" />
        {marks.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`bx-mark${m.right ? " is-right" : ""}`}
            style={{ left: m.x, top: m.y }}
            aria-pressed={current === m.id}
            data-hover={hover === m.id || undefined}
            onClick={() => choose(m.id)}
          >
            <span>{m.label}</span>
            <b>{nf.format(m.value)}</b>
          </button>
        ))}
      </div>
      <figcaption className="bx-relief-cap">
        <span>{labels.scale}</span>
        <span>{labels.note}</span>
        <details className="bx-table-toggle">
          <summary>{labels.table}</summary>
          <div className="bx-table-scroll" tabIndex={0} role="region" aria-label={labels.scene}>
            <table className="sob-trend-table">
              <thead><tr><th scope="col">{labels.country}</th><th scope="col">{labels.metric}</th></tr></thead>
              <tbody>
                {[...points].sort((a, b) => (b.value ?? -1) - (a.value ?? -1)).map((p) => (
                  <tr key={p.id}><td>{p.label}</td><td>{p.value === null ? "—" : nf.format(p.value)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </figcaption>
    </figure>
  )
}
