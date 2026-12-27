// Coordonnées des pays et des villes du périmètre State of BIB.
//
// Sources : GeoNames (CC BY 4.0) pour les villes et les territoires sans forme
// propre ; Natural Earth 1:50m (domaine public) pour le centre des pays.
// Rien n'est deviné : une ville dont le nom est ambigu dans son pays est omise.
//
// Usage (hors du dépôt, une seule fois) :
//   npm i --ignore-scripts all-the-cities@3
//   node scripts/geo/build-points.mjs <chemin/vers/node_modules/all-the-cities> > src/lib/geo/points.json
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { geoArea, geoCentroid } from "d3"
import { feature } from "topojson-client"

const require = createRequire(import.meta.url)
const cities = createRequire(process.cwd() + "/")(process.argv[2])
const world = require("world-atlas/countries-50m.json")
const source = readFileSync(new URL("../../src/lib/geo/names.ts", import.meta.url), "utf8")
const ISO = Object.fromEntries([...source.matchAll(/\b([A-Z]{3}): "([A-Z]{2})"/g)].map((m) => [m[1], m[2]]))
const NUMERIC = { ...JSON.parse(readFileSync(new URL("./iso-numeric.json", import.meta.url), "utf8")) }

const MIN_POPULATION = 50_000
export const key = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
const round = ([lon, lat]) => [Math.round(lon * 100) / 100, Math.round(lat * 100) / 100]

const shapes = new Map(feature(world, world.objects.countries).features.map((f) => [String(f.id), f]))
// Centre du plus grand polygone : évite qu'un archipel lointain déplace le point.
const center = (f) => {
  const polys = f.geometry.type === "MultiPolygon" ? f.geometry.coordinates.map((c) => ({ type: "Polygon", coordinates: c })) : [f.geometry]
  return geoCentroid(polys.sort((a, b) => geoArea(b) - geoArea(a))[0])
}

const out = { countries: {}, cities: {} }
for (const [iso3, iso2] of Object.entries(ISO)) {
  const inCountry = cities.filter((c) => c.country === iso2)
  const shape = shapes.get(NUMERIC[iso3])
  const main = [...inCountry].sort((a, b) => b.population - a.population)[0]
  if (shape) out.countries[iso3] = round(center(shape))
  else if (main) out.countries[iso3] = round(main.loc.coordinates)
  const byKey = new Map()
  // La plus grande ville est toujours retenue (petits États insulaires).
  for (const c of inCountry.filter((x) => x.population >= MIN_POPULATION || x === main || x.featureCode === "PPLC")) {
    const k = key(c.name)
    byKey.set(k, [...(byKey.get(k) ?? []), c])
  }
  const list = {}
  for (const [k, v] of [...byKey].sort()) if (v.length === 1) list[k] = round(v[0].loc.coordinates)
  out.cities[iso3] = list
}
process.stdout.write(JSON.stringify(out).replace(/("[A-Z]{3}":)/g, "\n$1") + "\n")
