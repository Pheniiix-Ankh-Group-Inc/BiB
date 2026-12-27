/**
 * Catalogue des médias éditoriaux du site public (inventaire : docs/MEDIAS.md).
 *
 * - « photo » : photographie réelle, licence et auteur vérifiés.
 * - « ambiance » : image générée d'un lieu ou d'une matière. Elle ne montre
 *   personne et n'est jamais présentée comme une photo d'événement BIB.
 *
 * Un visuel dont `file` vaut null n'est pas affiché : la section utilise alors
 * son visuel de repli ou une composition typographique.
 */
export type VisualKey = "home" | "events" | "sob" | "newsletter" | "about" | "hero" | "mission" | "missionPage" | "spotlight" | "inAction"

export type VisualSource = {
  kind: "photo" | "ambiance"
  provider: string
  /** Page de la photo ou identifiant de la création. */
  reference: string
  license: string
  author?: string
}

export type Visual = {
  /** Chemin public, ex. "/images/editorial/home-2880.jpg", ou null tant que le fichier autorisé n'est pas déposé. */
  file: string | null
  width: number
  height: number
  /** Cadrage vertical servi sous 768 px. */
  mobile?: string
  /** Clé du texte alternatif dans l'espace de messages « Visuals ». */
  alt: VisualKey
  /** Point focal (object-position). */
  focus: string
  source: VisualSource
}

const canva = (reference: string): VisualSource => ({
  kind: "ambiance",
  provider: "Canva (image générée)",
  reference,
  license: "Conditions Canva AI, usage commercial permis ; fichiers HD validés le 25 novembre 2026 (PR #73)",
})
const toProvide: VisualSource = { kind: "photo", provider: "À fournir", reference: "", license: "" }

export const VISUALS: Record<VisualKey, Visual> = {
  home: { file: "/images/editorial/home-2880.jpg", width: 2880, height: 1440, mobile: "/images/editorial/home-mobile-1824.jpg", alt: "home", focus: "70% 50%", source: canva("MAHbxK6qdms") },
  events: { file: "/images/editorial/events-2496.jpg", width: 2496, height: 1664, alt: "events", focus: "40% 55%", source: canva("MAHbxGxt9Jc") },
  sob: { file: "/images/editorial/sob-2720.jpg", width: 2720, height: 1536, alt: "sob", focus: "60% 70%", source: canva("MAHbxFcLCME") },
  newsletter: { file: "/images/editorial/newsletter-1824.jpg", width: 1824, height: 2272, alt: "newsletter", focus: "40% 50%", source: canva("MAHbxO0Q_TM") },
  about: { file: "/images/editorial/about-2880.jpg", width: 2880, height: 1440, alt: "about", focus: "50% 55%", source: canva("MAHbxMVUtYE") },
  hero: { file: null, width: 1920, height: 1080, alt: "hero", focus: "70% 40%", source: toProvide },
  mission: { file: null, width: 2400, height: 1600, alt: "mission", focus: "50% 45%", source: toProvide },
  missionPage: { file: null, width: 2400, height: 1600, alt: "missionPage", focus: "50% 45%", source: toProvide },
  spotlight: { file: null, width: 2000, height: 2500, alt: "spotlight", focus: "50% 35%", source: toProvide },
  inAction: { file: null, width: 2400, height: 1600, alt: "inAction", focus: "50% 45%", source: toProvide },
}

export function visual(key: VisualKey): (Visual & { file: string }) | null {
  const v = VISUALS[key]
  return v.file ? { ...v, file: v.file } : null
}

/** Premier visuel disponible parmi une liste ordonnée (visuel voulu, puis repli). */
export function firstVisual(...keys: VisualKey[]): VisualKey | null {
  return keys.find((k) => VISUALS[k].file) ?? null
}

/**
 * Film d'ouverture de l'accueil : MP4 H.264 sans piste audio, 10 à 16 s.
 * null tant qu'aucun fichier autorisé n'est déposé : l'accueil montre l'affiche.
 */
export const HERO_FILM: { file: string; source: VisualSource[] } | null = null
