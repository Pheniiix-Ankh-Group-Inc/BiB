/**
 * Relief de l'activité : surface calculée à partir des valeurs publiées.
 *
 * Chaque sommet a exactement la hauteur « valeur ÷ maximum » du pays qu'il
 * représente. Entre deux sommets, la pente est un guide visuel (enveloppe de
 * cloches, sans addition) : elle ne représente aucune mesure.
 */
export interface ReliefPoint {
  id: string
  label: string
  value: number | null
  at: [number, number] | null
}

export interface ReliefBox {
  west: number
  east: number
  south: number
  north: number
}

export const RELIEF_BOXES: Record<"all" | "Africa" | "Caribbean", ReliefBox> = {
  all: { west: -92, east: 62, south: -37, north: 40 },
  Africa: { west: -32, east: 62, south: -37, north: 40 },
  Caribbean: { west: -91, east: -52, south: 1, north: 29 },
}

export interface ReliefSummit {
  id: string
  label: string
  value: number
  /** Hauteur normalisée, entre 0 et 1. */
  h: number
  i: number
  j: number
}

export interface Relief {
  nx: number
  ny: number
  /** Hauteurs normalisées des nœuds, ligne par ligne, du nord au sud. */
  heights: Float32Array
  max: number
  summits: ReliefSummit[]
}

/** null si aucune valeur strictement positive n'est localisée : la scène n'est alors pas affichée. */
export function buildRelief(points: ReliefPoint[], box: ReliefBox, nx: number, ny: number, spread = 1.7): Relief | null {
  const placed = points.filter(
    (p): p is ReliefPoint & { value: number; at: [number, number] } =>
      p.value !== null && Number.isFinite(p.value) && p.value >= 0 && !!p.at &&
      p.at[0] >= box.west && p.at[0] <= box.east && p.at[1] >= box.south && p.at[1] <= box.north,
  )
  const max = placed.reduce((m, p) => Math.max(m, p.value), 0)
  if (max <= 0) return null
  const summits = placed
    .map((p) => ({
      id: p.id,
      label: p.label,
      value: p.value,
      h: p.value / max,
      // Le sommet est posé sur le nœud le plus proche : sa hauteur est exacte.
      i: Math.round(((p.at[0] - box.west) / (box.east - box.west)) * (nx - 1)),
      j: Math.round(((box.north - p.at[1]) / (box.north - box.south)) * (ny - 1)),
    }))
    .sort((a, b) => b.value - a.value)
  const heights = new Float32Array(nx * ny)
  const reach = Math.ceil(spread * 3)
  for (const s of summits) {
    if (s.h === 0) continue
    for (let j = Math.max(0, s.j - reach); j <= Math.min(ny - 1, s.j + reach); j++) {
      for (let i = Math.max(0, s.i - reach); i <= Math.min(nx - 1, s.i + reach); i++) {
        const d2 = (i - s.i) ** 2 + (j - s.j) ** 2
        const v = s.h * Math.exp(-d2 / (2 * spread * spread))
        if (v > heights[j * nx + i]) heights[j * nx + i] = v
      }
    }
  }
  return { nx, ny, heights, max, summits }
}

/** Segments d'isoligne dans une maille (coordonnées 0–1), pour un niveau donné. */
export function cellContour(tl: number, tr: number, br: number, bl: number, level: number): [number, number, number, number][] {
  const cut = (a: number, b: number) => (level - a) / (b - a)
  const pts: [number, number][] = []
  if (tl < level !== tr < level) pts.push([cut(tl, tr), 0])
  if (tr < level !== br < level) pts.push([1, cut(tr, br)])
  if (bl < level !== br < level) pts.push([cut(bl, br), 1])
  if (tl < level !== bl < level) pts.push([0, cut(tl, bl)])
  if (pts.length === 2) return [[...pts[0], ...pts[1]]]
  if (pts.length === 4) return [[...pts[0], ...pts[1]], [...pts[2], ...pts[3]]]
  return []
}
