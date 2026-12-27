import "server-only"
import raw from "./points.json"

/**
 * Position des pays et des villes du périmètre (GeoNames et Natural Earth,
 * attribution sur /data-sources ; table produite par scripts/geo).
 * Une ville absente ou ambiguë renvoie null : elle reste dans les listes, mais
 * n'est jamais placée au hasard sur une scène.
 */
export type LonLat = [number, number]

const POINTS = raw as unknown as { countries: Record<string, LonLat>; cities: Record<string, Record<string, LonLat>> }

const key = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()

export function countryPoint(iso3: string): LonLat | null {
  return POINTS.countries[iso3] ?? null
}

/** `city` est le nom d'origine de la source, avant traduction. */
export function cityPoint(iso3: string, city: string): LonLat | null {
  return POINTS.cities[iso3]?.[key(city)] ?? null
}
