"use client"

import { feature } from "topojson-client"

export type LandFeature = GeoJSON.Feature<GeoJSON.Geometry> & { id: string }

let pending: Promise<LandFeature[]> | null = null

/** Contours des pays (fichier local du site), chargés une seule fois pour toutes les scènes. */
export function loadLand(): Promise<LandFeature[]> {
  pending ??= fetch("/data/countries-110m.json")
    .then((r) => {
      if (!r.ok) throw new Error(`land ${r.status}`)
      return r.json()
    })
    .then((world) => (feature(world, world.objects.countries) as unknown as { features: LandFeature[] }).features)
    .catch((e) => {
      pending = null
      throw e
    })
  return pending
}
