import rules from "../../../data/ecosystem-rules.json"
import type { SobEcosystemMix } from "@/components/state-of-bib/types"

const TECHNICAL = rules.technical_name_patterns.map((p) => new RegExp(p, "i"))

/** Regroupement interne de la source (copie, cohorte, total) : ce n'est pas un écosystème. */
export function isTechnicalEcosystem(name: string | null | undefined): boolean {
  return !name || TECHNICAL.some((r) => r.test(name))
}

/**
 * Le pipeline écarte ces regroupements depuis la version 2026.12.1. Les
 * versions déjà publiées sont figées et peuvent encore en contenir : le site
 * applique la même règle à l'affichage, sans modifier les données.
 */
export function publicEcosystems(mix: SobEcosystemMix): SobEcosystemMix {
  return { ...mix, ecosystems: mix.ecosystems.filter((e) => !isTechnicalEcosystem(e.name)) }
}
