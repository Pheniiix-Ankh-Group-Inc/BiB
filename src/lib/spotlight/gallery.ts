/**
 * Contrat de présentation de la galerie Startup Spotlight.
 *
 * Aucun annuaire de startups n'existe aujourd'hui dans BIB : ce type décrit ce
 * que la page sait afficher, pas une table. Il ne comporte volontairement
 * aucun montant (levée, valorisation, financement).
 */
export interface SpotlightProfile {
  id: string
  slug: string
  title: string
  summary: string
  sector: string | null
  region: string | null
  city: string | null
  country: string | null
  stage: string | null
  /** Date réelle de publication (AAAA-MM-JJ). */
  publishedAt: string | null
  media: { src: string; width: number; height: number; alt: string; credit: string | null } | null
  /** Article existant du site ; sans lien, la fiche n'est pas cliquable. */
  storyHref: string | null
}

export type SpotlightSort = "editorial" | "az" | "recent"
export const SPOTLIGHT_SORTS: SpotlightSort[] = ["editorial", "az", "recent"]

export interface SpotlightFilters {
  q: string
  sector: string
  region: string
  stage: string
  sort: SpotlightSort
}

export const NO_FILTERS: SpotlightFilters = { q: "", sector: "", region: "", stage: "", sort: "editorial" }

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()

export function filterProfiles(profiles: SpotlightProfile[], f: SpotlightFilters, locale: string): SpotlightProfile[] {
  const q = fold(f.q.trim())
  const out = profiles.filter(
    (p) =>
      (!f.sector || p.sector === f.sector) &&
      (!f.region || p.region === f.region) &&
      (!f.stage || p.stage === f.stage) &&
      (!q || fold([p.title, p.summary, p.sector, p.city, p.country].filter(Boolean).join(" ")).includes(q)),
  )
  if (f.sort === "az") return out.sort((a, b) => a.title.localeCompare(b.title, locale))
  // Un profil sans date réelle passe après les profils datés.
  if (f.sort === "recent") return out.sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
  return out
}

/** Valeurs réellement présentes, avec leur nombre de profils. */
export function facet(profiles: SpotlightProfile[], key: "sector" | "region" | "stage"): { value: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const p of profiles) if (p[key]) counts.set(p[key], (counts.get(p[key]) ?? 0) + 1)
  return [...counts].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
}
