"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import * as d3 from "d3"
import { useLocale, useTranslations } from "next-intl"
import type { SceneCity, SceneCountry } from "@/lib/sob/scene"
import { countryStats } from "@/lib/sob/explore"
import { loadLand, type LandFeature } from "@/lib/geo/land"
import { prepareCanvas, useLatest, useOnScreen, useSize } from "@/lib/dom/motion"
import { useSobExplorer } from "./SobExplorer"

type Layer = "countries" | "cities"
interface GlobePoint {
  id: string
  name: string
  detail: string
  value: number | null
  at: [number, number] | null
}

/** Vue de départ : l'Atlantique au centre, Afrique et Caraïbes visibles ensemble. */
const START: [number, number] = [22, -9]
const SWAY = 16
const ZOOM: [number, number] = [0.8, 3.2]
const GRID = d3.geoGraticule().step([15, 15])()

const clampPhi = (v: number) => Math.max(-70, Math.min(70, v))

/**
 * Globe orthographique (canvas). Les points viennent uniquement de positions
 * vérifiées ; leur surface est proportionnelle à la valeur. Aucun arc : la
 * source ne décrit aucune relation entre pays ou villes. La même information
 * est disponible dans la liste, qui oriente le globe.
 */
export function SobGlobe({ countries, cities, asOf }: { countries: SceneCountry[]; cities: SceneCity[]; asOf: string }) {
  const t = useTranslations("Pub.sob.globe")
  const x = useTranslations("SobExplore")
  const locale = useLocale()
  const { filters, update, city, setCity, reducedMotion } = useSobExplorer()
  const { region, metric, country } = filters
  const [layer, setLayer] = useState<Layer>("countries")
  const [playing, setPlaying] = useState(true)
  const [land, setLand] = useState<LandFeature[]>([])
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const { w, h } = useSize(frame)
  const onScreen = useOnScreen(frame)
  const nf = useMemo(() => new Intl.NumberFormat(locale), [locale])

  // Choisir une ville ailleurs dans la page fait passer le globe aux villes.
  const [lastCity, setLastCity] = useState(city)
  if (city !== lastCity) {
    setLastCity(city)
    if (city) setLayer("cities")
  }

  const points = useMemo<GlobePoint[]>(() => {
    if (layer === "cities") return cities.map((c) => ({ id: c.id, name: c.city, detail: c.country, value: c.devs_active_28d, at: c.at }))
    const stats = countryStats(countries, { region, metric })
    return countries
      .flatMap((c) => {
        const s = stats.get(c.iso_a3)
        return s ? [{ id: s.iso, name: s.name, detail: x(`filters.regions.${s.region === "Caribbean" ? "Caribbean" : "Africa"}`), value: s.value, at: c.at }] : []
      })
      .sort((a, b) => (b.value ?? -1) - (a.value ?? -1))
  }, [layer, cities, countries, region, metric, x])
  const max = Math.max(0, ...points.map((p) => p.value ?? 0))
  const selectedId = layer === "cities" ? city : country
  const selected = points.find((p) => p.id === selectedId) ?? null
  const unit = layer === "cities" ? x("filters.metrics.devs_active_28d") : x(`filters.metrics.${metric}`)

  const motion = useRef({
    rotate: [...START] as [number, number],
    zoom: 1,
    velocity: [0, 0] as [number, number],
    phase: 0,
    tween: null as null | { from: [number, number]; to: [number, number]; z0: number; z1: number; t0: number },
    drag: null as null | { x: number; y: number; t: number; moved: number },
    hover: null as string | null,
    raf: 0,
    last: 0,
  })
  const live = useLatest({ points, max, land, w, h, selectedId, onScreen, playing: playing && !reducedMotion, reducedMotion, nf })

  const paint = useCallback(() => {
    const el = canvas.current
    const s = live.current
    const m = motion.current
    if (!el || s.w === 0 || s.h === 0) return
    const ctx = prepareCanvas(el, s.w, s.h)
    if (!ctx) return
    const base = Math.min(s.w * 0.46, s.h * 0.43)
    const R = base * m.zoom
    const cx = s.w / 2
    const cy = s.h / 2
    const projection = d3.geoOrthographic().scale(R).translate([cx, cy]).rotate([m.rotate[0], m.rotate[1]]).clipAngle(90).precision(0.6)
    const path = d3.geoPath(projection, ctx)
    ctx.clearRect(0, 0, s.w, s.h)

    // Halo mat puis sphère.
    const halo = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.28)
    halo.addColorStop(0, "rgba(207, 200, 188, 0.10)")
    halo.addColorStop(1, "rgba(207, 200, 188, 0)")
    ctx.fillStyle = halo
    ctx.fillRect(0, 0, s.w, s.h)
    const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.45, R * 0.1, cx, cy, R)
    body.addColorStop(0, "#34322E")
    body.addColorStop(0.65, "#1F1E1B")
    body.addColorStop(1, "#121210")
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.fillStyle = body
    ctx.fill()

    ctx.beginPath()
    path(GRID)
    ctx.strokeStyle = "rgba(207, 200, 188, 0.09)"
    ctx.lineWidth = 0.6
    ctx.stroke()

    ctx.beginPath()
    for (const f of s.land) path(f)
    ctx.fillStyle = "rgba(207, 200, 188, 0.11)"
    ctx.fill()
    ctx.strokeStyle = "rgba(216, 199, 164, 0.42)"
    ctx.lineWidth = 0.7
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.strokeStyle = "rgba(216, 199, 164, 0.32)"
    ctx.lineWidth = 1
    ctx.stroke()

    // Points visibles : aire proportionnelle à la valeur, base zéro.
    const centre: [number, number] = [-m.rotate[0], -m.rotate[1]]
    const biggest = base * 0.115 * Math.sqrt(m.zoom)
    const visible = s.points.flatMap((p) => {
      if (!p.at || !p.value || d3.geoDistance(p.at, centre) > 1.5) return []
      const xy = projection(p.at)
      return xy ? [{ p, x: xy[0], y: xy[1], r: Math.max(1.6, biggest * Math.sqrt(p.value / s.max)) }] : []
    })
    for (const v of visible) {
      const active = v.p.id === s.selectedId || v.p.id === m.hover
      ctx.beginPath()
      ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2)
      ctx.fillStyle = active ? "rgba(245, 241, 233, 0.92)" : "rgba(201, 164, 92, 0.72)"
      ctx.fill()
      ctx.strokeStyle = active ? "#F5F1E9" : "rgba(18, 18, 16, 0.7)"
      ctx.lineWidth = 1
      ctx.stroke()
      if (v.p.id === s.selectedId) {
        ctx.beginPath()
        ctx.arc(v.x, v.y, v.r + 6, 0, Math.PI * 2)
        ctx.strokeStyle = "#C9A45C"
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    }

    // Noms : sélection, survol, puis les plus grandes valeurs sans recouvrement.
    const size = s.w < 640 ? 12 : 14
    ctx.font = `500 ${size}px ${getComputedStyle(el).fontFamily}`
    ctx.textBaseline = "middle"
    const boxes: [number, number, number, number][] = []
    const important = (id: string) => Number(id === s.selectedId) * 2 + Number(id === m.hover)
    const ordered = [...visible].sort((a, b) => important(b.p.id) - important(a.p.id))
    for (const v of ordered) {
      if (boxes.length >= (s.w < 640 ? 4 : 8) && !important(v.p.id)) continue
      const text = v.p.name
      const tw = ctx.measureText(text).width
      const flip = v.x + v.r + 10 + tw > s.w - 8
      const x0 = flip ? v.x - v.r - 8 - tw : v.x + v.r + 8
      const b: [number, number, number, number] = [x0 - 4, v.y - size * 0.8, x0 + tw + 4, v.y + size * 0.8]
      if (boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) && !important(v.p.id)) continue
      boxes.push(b)
      ctx.lineWidth = 4
      ctx.lineJoin = "round"
      ctx.strokeStyle = "rgba(18, 18, 16, 0.85)"
      ctx.strokeText(text, x0, v.y)
      ctx.fillStyle = "#F5F1E9"
      ctx.fillText(text, x0, v.y)
    }
  }, [live])

  /** Une image, puis la suivante seulement s'il reste un mouvement et que la scène est visible. */
  const wake = useCallback(() => {
    const m = motion.current
    if (m.raf) return
    m.last = performance.now()
    m.raf = requestAnimationFrame(function step(now) {
      const s = live.current
      const dt = Math.min(50, now - m.last)
      m.last = now
      m.raf = 0
      let again = false
      if (m.tween) {
        const k = s.reducedMotion ? 1 : Math.min(1, (now - m.tween.t0) / 900)
        const e = d3.easeCubicInOut(k)
        const turn = ((m.tween.to[0] - m.tween.from[0] + 540) % 360) - 180
        m.rotate = [m.tween.from[0] + turn * e, m.tween.from[1] + (m.tween.to[1] - m.tween.from[1]) * e]
        m.zoom = m.tween.z0 + (m.tween.z1 - m.tween.z0) * e
        if (k < 1) again = true
        else m.tween = null
      } else if (!m.drag && Math.hypot(...m.velocity) > 0.004) {
        m.rotate = [m.rotate[0] + m.velocity[0] * dt, clampPhi(m.rotate[1] + m.velocity[1] * dt)]
        const slow = Math.exp(-dt / 260)
        m.velocity = [m.velocity[0] * slow, m.velocity[1] * slow]
        again = true
      } else if (s.playing && !m.drag) {
        const before = Math.sin(m.phase) * SWAY
        m.phase += dt / 9000
        m.rotate = [m.rotate[0] + Math.sin(m.phase) * SWAY - before, m.rotate[1]]
        again = true
      }
      paint()
      if (again && s.onScreen) {
        m.last = now
        m.raf = requestAnimationFrame(step)
      }
    })
  }, [live, paint])

  useEffect(() => {
    let alive = true
    loadLand().then((f) => alive && setLand(f)).catch(() => {})
    const m = motion.current
    return () => {
      alive = false
      cancelAnimationFrame(m.raf)
      m.raf = 0
    }
  }, [])

  useEffect(() => {
    wake()
  }, [wake, points, land, w, h, selectedId, onScreen, playing, reducedMotion])

  const flyTo = useCallback((at: [number, number] | null, zoom?: number) => {
    const m = motion.current
    if (!at) return
    m.velocity = [0, 0]
    m.tween = { from: [...m.rotate], to: [-at[0], clampPhi(-at[1])], z0: m.zoom, z1: zoom ?? Math.max(m.zoom, 1.35), t0: performance.now() }
    wake()
  }, [wake])

  // Toute sélection (globe, listes, carte, relief) arrête la rotation et oriente la scène.
  const target = selected?.at ?? null
  const targetKey = target ? `${selectedId}` : null
  const [lastTarget, setLastTarget] = useState<string | null>(null)
  if (targetKey !== lastTarget) {
    setLastTarget(targetKey)
    if (targetKey) setPlaying(false)
  }
  const latestTarget = useLatest(target)
  useEffect(() => {
    if (targetKey) flyTo(latestTarget.current)
  }, [targetKey, flyTo, latestTarget])

  const choose = (id: string) => {
    const next = id === selectedId ? null : id
    if (layer === "cities") setCity(next)
    else update({ country: next })
  }
  const rotateBy = (dx: number, dy: number) => {
    const m = motion.current
    setPlaying(false)
    m.velocity = [0, 0]
    m.tween = { from: [...m.rotate], to: [m.rotate[0] + dx, clampPhi(m.rotate[1] + dy)], z0: m.zoom, z1: m.zoom, t0: performance.now() - 450 }
    wake()
  }
  const zoomBy = (k: number) => {
    const m = motion.current
    m.tween = { from: [...m.rotate], to: [...m.rotate], z0: m.zoom, z1: Math.max(ZOOM[0], Math.min(ZOOM[1], m.zoom * k)), t0: performance.now() - 450 }
    wake()
  }
  const reset = () => {
    motion.current.phase = 0
    flyTo([-START[0], -START[1]], 1)
  }

  const hit = (e: React.PointerEvent): string | null => {
    const el = canvas.current
    const m = motion.current
    if (!el) return null
    const r = el.getBoundingClientRect()
    const base = Math.min(w * 0.46, h * 0.43)
    const projection = d3.geoOrthographic().scale(base * m.zoom).translate([w / 2, h / 2]).rotate([m.rotate[0], m.rotate[1]])
    let best: { id: string; d: number } | null = null
    for (const p of points) {
      if (!p.at || !p.value || d3.geoDistance(p.at, [-m.rotate[0], -m.rotate[1]]) > 1.5) continue
      const xy = projection(p.at)
      if (!xy) continue
      const d = Math.hypot(e.clientX - r.left - xy[0], e.clientY - r.top - xy[1])
      const reach = Math.max(e.pointerType === "touch" ? 24 : 14, base * 0.115 * Math.sqrt(m.zoom) * Math.sqrt(p.value / max))
      if (d <= reach && (!best || d < best.d)) best = { id: p.id, d }
    }
    return best?.id ?? null
  }

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    motion.current.drag = { x: e.clientX, y: e.clientY, t: e.timeStamp, moved: 0 }
    motion.current.velocity = [0, 0]
    motion.current.tween = null
  }
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const m = motion.current
    if (!m.drag) {
      if (e.pointerType === "touch") return
      const id = hit(e)
      e.currentTarget.style.cursor = id ? "pointer" : "grab"
      if (id !== m.hover) {
        m.hover = id
        wake()
      }
      return
    }
    const dx = e.clientX - m.drag.x
    const dy = e.clientY - m.drag.y
    const dt = Math.max(1, e.timeStamp - m.drag.t)
    const k = 57 / (Math.min(w * 0.46, h * 0.43) * m.zoom)
    const vertical = e.pointerType === "touch" ? 0 : -dy * k
    m.rotate = [m.rotate[0] + dx * k, clampPhi(m.rotate[1] + vertical)]
    m.velocity = [Math.max(-0.12, Math.min(0.12, (dx * k) / dt)), Math.max(-0.08, Math.min(0.08, vertical / dt))]
    const moved = m.drag.moved + Math.hypot(dx, dy)
    m.drag = { x: e.clientX, y: e.clientY, t: e.timeStamp, moved }
    if (moved > 5 && playing) setPlaying(false)
    wake()
  }
  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const m = motion.current
    const drag = m.drag
    m.drag = null
    if (!drag) return
    if (reducedMotion || e.timeStamp - drag.t > 90) m.velocity = [0, 0]
    if (drag.moved <= 5 && e.type === "pointerup") {
      const id = hit(e)
      if (id) choose(id)
    }
    wake()
  }
  const onKey = (e: React.KeyboardEvent) => {
    const act: Record<string, () => void> = {
      ArrowLeft: () => rotateBy(15, 0),
      ArrowRight: () => rotateBy(-15, 0),
      ArrowUp: () => rotateBy(0, -12),
      ArrowDown: () => rotateBy(0, 12),
      "+": () => zoomBy(1.3),
      "=": () => zoomBy(1.3),
      "-": () => zoomBy(1 / 1.3),
      "0": reset,
    }
    if (!act[e.key]) return
    e.preventDefault()
    act[e.key]()
  }

  const rows = (list: GlobePoint[]) => (
    <ul className="bx-globe-list">
      {list.map((p) => (
        <li key={p.id}>
          <button type="button" aria-pressed={p.id === selectedId} onClick={() => choose(p.id)}>
            <span>{p.name}<small>{p.detail}{!p.at && ` · ${t("unplaced")}`}</small></span>
            <b>{p.value === null ? "—" : nf.format(p.value)}</b>
          </button>
        </li>
      ))}
    </ul>
  )

  return (
    <div className="bx-globe">
      <div ref={frame} className="bx-globe-stage">
        <canvas
          ref={canvas}
          tabIndex={0}
          role="application"
          aria-label={t("label", { what: `${t(layer)}, ${unit}` })}
          onKeyDown={onKey}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={() => {
            if (motion.current.hover) {
              motion.current.hover = null
              wake()
            }
          }}
        />
      </div>
      <div className="bx-globe-panel">
        <div className="sob-seg" role="group" aria-label={t("layer")}>
          {(["countries", "cities"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={layer === l} onClick={() => setLayer(l)}>{t(l)}</button>
          ))}
        </div>
        <div className="bx-globe-detail" aria-live="polite">
          {selected ? (
            <>
              <p className="bx-h3">{selected.name}</p>
              <p className="bx-meta">{selected.detail}</p>
              <p className="bx-num">{selected.value === null ? "—" : nf.format(selected.value)}</p>
              <p className="bx-meta">{unit}<br />{t("asOf", { date: asOf })}</p>
            </>
          ) : (
            <p className="bx-meta">{points.length ? t("pick") : t("none")}</p>
          )}
        </div>
      </div>
      <div className="bx-globe-tools">
        <button type="button" onClick={() => rotateBy(15, 0)} aria-label={t("west")}>←</button>
        <button type="button" onClick={() => rotateBy(-15, 0)} aria-label={t("east")}>→</button>
        <button type="button" onClick={() => zoomBy(1.3)} aria-label={t("zoomIn")}>+</button>
        <button type="button" onClick={() => zoomBy(1 / 1.3)} aria-label={t("zoomOut")}>−</button>
        <button type="button" onClick={reset}>{t("reset")}</button>
        {!reducedMotion && (
          <button type="button" onClick={() => setPlaying((v) => !v)}>{playing ? t("pause") : t("play")}</button>
        )}
      </div>
      <div className="bx-globe-under">
        <p className="bx-meta">{t("legend")} {layer === "cities" ? t("citiesNote") : t("countriesNote")}</p>
        {rows(points.slice(0, 12))}
        {points.length > 12 && (
          <details className="bx-table-toggle">
            <summary>{t("more")}</summary>
            {rows(points.slice(12))}
          </details>
        )}
      </div>
    </div>
  )
}
