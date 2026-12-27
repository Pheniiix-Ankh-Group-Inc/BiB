import { describe, expect, it } from "vitest"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { DEFAULT_FILTERS, filterParams, mergeFilterParams } from "@/lib/sob/explore"
import { RELIEF_BOXES, buildRelief, cellContour } from "@/lib/sob/relief"
import { sceneData } from "@/lib/sob/scene"
import { cityPoint, countryPoint } from "@/lib/geo/points"
import { NO_FILTERS, facet, filterProfiles, type SpotlightProfile } from "@/lib/spotlight/gallery"

const ROOT = path.resolve(__dirname, "../..")
const read = (p: string) => readFileSync(path.join(ROOT, p), "utf8")

describe("State of BIB : filtres et version consultée", () => {
  it("un changement de filtre conserve la version", () => {
    const q = mergeFilterParams("?version=v2&region=Africa", { ...DEFAULT_FILTERS, region: "Caribbean" })
    expect(q.get("version")).toBe("v2")
    expect(q.get("region")).toBe("Caribbean")
  })
  it("revenir aux filtres par défaut les retire de l'URL sans toucher au reste", () => {
    expect(mergeFilterParams("?version=v2&region=Africa", DEFAULT_FILTERS).toString()).toBe("version=v2")
  })
  it("le formulaire de version reprend les filtres, pas la version", () => {
    const kept = Object.fromEntries(filterParams({ version: "v2", region: "Africa", inconnu: "x" }))
    expect(kept).toEqual({ region: "Africa" })
  })
})

describe("relief de l'activité", () => {
  const p = (id: string, value: number | null, at: [number, number] | null) => ({ id, label: id, value, at })
  const box = RELIEF_BOXES.all
  it("chaque sommet a exactement la hauteur valeur ÷ maximum", () => {
    const r = buildRelief([p("A", 100, [8, 9]), p("B", 25, [-70, 19])], box, 80, 40)!
    expect(r.max).toBe(100)
    for (const s of r.summits) expect(r.heights[s.j * r.nx + s.i]).toBeCloseTo(s.value / 100, 5)
  })
  it("ignore les valeurs nulles, négatives, sans position ou hors cadre", () => {
    const r = buildRelief([p("A", 10, [8, 9]), p("B", null, [8, 9]), p("C", 5, null), p("D", -3, [8, 9]), p("E", 900, [150, 0])], box, 40, 20)!
    expect(r.summits.map((s) => s.id)).toEqual(["A"])
  })
  it("sans valeur positive, aucune scène", () => {
    expect(buildRelief([p("A", 0, [8, 9])], box, 40, 20)).toBeNull()
    expect(buildRelief([], box, 40, 20)).toBeNull()
  })
  it("les isolignes ne traversent que les mailles concernées", () => {
    expect(cellContour(0, 0, 0, 0, 0.5)).toEqual([])
    expect(cellContour(1, 0, 0, 0, 0.5)).toHaveLength(1)
    expect(cellContour(1, 0, 1, 0, 0.5)).toHaveLength(2)
  })
})

describe("positions géographiques", () => {
  it("un lieu inconnu n'a pas de position inventée", () => {
    expect(countryPoint("XXX")).toBeNull()
    expect(cityPoint("NGA", "Ville inexistante")).toBeNull()
  })
  it("les villes gardent un identifiant stable quand leur nom est traduit", () => {
    const c = { rank: 1, city: "Cairo", country: "Egypt", iso_a3: "EGY", devs_active_28d: 3 }
    const { cities } = sceneData({ countryMap: [], topCities: [c] }, { countryMap: [], topCities: [{ ...c, city: "Le Caire" }] })
    expect(cities[0]).toMatchObject({ id: "EGY:Cairo", city: "Le Caire" })
    expect(cities[0].at).not.toBeNull()
  })
})

describe("galerie Startup Spotlight", () => {
  const make = (id: string, more: Partial<SpotlightProfile>): SpotlightProfile => ({ id, slug: id, title: id, summary: "", sector: null, region: null, city: null, country: null, stage: null, publishedAt: null, media: null, storyHref: null, ...more })
  const list = [make("Zoé", { sector: "Paiements", publishedAt: "2026-01-01" }), make("Écho", { sector: "Culture" }), make("Alba", { sector: "Culture", publishedAt: "2026-03-01" })]
  const ids = (f: Partial<typeof NO_FILTERS>) => filterProfiles(list, { ...NO_FILTERS, ...f }, "fr").map((x) => x.id)
  it("filtre, cherche sans accents et trie sans modifier la source", () => {
    expect(ids({ sector: "Culture" })).toEqual(["Écho", "Alba"])
    expect(ids({ q: "echo" })).toEqual(["Écho"])
    expect(ids({ sort: "az" })).toEqual(["Alba", "Écho", "Zoé"])
    expect(ids({ sort: "recent" })).toEqual(["Alba", "Zoé", "Écho"])
    expect(ids({})).toEqual(["Zoé", "Écho", "Alba"])
    expect(ids({ q: "rien" })).toEqual([])
  })
  it("les facettes ne comptent que les valeurs présentes", () => {
    expect(facet(list, "sector")).toEqual([{ value: "Culture", count: 2 }, { value: "Paiements", count: 1 }])
    expect(facet(list, "stage")).toEqual([])
  })
  it("ni le contrat ni les textes ne prévoient de montant", () => {
    expect(read("src/lib/spotlight/gallery.ts")).not.toMatch(/^\s*(amount|funding|raised|valuation|capital)\w*\??:/im)
    for (const l of ["fr", "en", "es"]) {
      const m = JSON.parse(read(`src/messages/${l}.json`))
      expect(JSON.stringify([m.Spotlight, m.Pub.spotlight])).not.toMatch(/[$€£]\s?\d|\d\s?[$€£]|\bUSD\b|\bEUR\b/)
    }
  })
  it("les données de test sont ignorées en production et jamais importées", () => {
    expect(read("src/lib/spotlight/profiles.ts")).toMatch(/NODE_ENV === "production" \|\| !file/)
    const files = readdirSync(path.join(ROOT, "src"), { recursive: true }).map(String).filter((f) => /\.tsx?$/.test(f))
    for (const f of files) expect(read(`src/${f}`), f).not.toMatch(/spotlight-fixture|mock-supabase/)
  })
})

describe("page Fondateurs", () => {
  it("est une page, et non une redirection ; l'ancre de /about demeure", () => {
    expect(read("src/app/[locale]/(public)/fondateurs/page.tsx")).not.toMatch(/redirect\(/i)
    expect(read("src/app/[locale]/(public)/about/page.tsx")).toContain('id="fondateurs"')
    for (const f of ["brice_mimifir", "fadjiah_collin_mazile"]) expect(existsSync(path.join(ROOT, `public/images/${f}.jpg`))).toBe(true)
  })
})
