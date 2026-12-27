import type { SobCity, SobCountry } from "@/components/state-of-bib/types"
import { cityPoint, countryPoint, type LonLat } from "@/lib/geo/points"

/** Données minimales, publiées et sérialisables, transmises aux scènes (relief et globe). */
export type SceneCountry = SobCountry & { at: LonLat | null }
export type SceneCity = SobCity & { id: string; at: LonLat | null }

interface Geo {
  countryMap: SobCountry[]
  topCities: SobCity[]
}

/** `source` porte les noms d'origine (recherche des positions), `shown` les noms traduits, dans le même ordre. */
export function sceneData(source: Geo, shown: Geo): { countries: SceneCountry[]; cities: SceneCity[] } {
  return {
    countries: shown.countryMap.map(({ iso_a3, name, region, devs_active_28d, commits_lifetime, commits_last_12m }) => ({
      iso_a3, name, region, devs_active_28d, commits_lifetime, commits_last_12m, at: countryPoint(iso_a3),
    })),
    cities: shown.topCities.map(({ rank, city, country, iso_a3, devs_active_28d }, i) => ({
      rank, city, country, iso_a3, devs_active_28d,
      // Identifiant pays + ville : deux villes homonymes restent distinctes.
      id: `${iso_a3}:${source.topCities[i].city}`,
      at: cityPoint(iso_a3, source.topCities[i].city),
    })),
  }
}
