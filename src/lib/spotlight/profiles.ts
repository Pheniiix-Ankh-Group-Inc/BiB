import "server-only"
import type { SpotlightProfile } from "./gallery"

/**
 * Profils publiés. Aucune source éditoriale n'est encore approuvée : la liste
 * est vide et la page affiche son état d'attente.
 *
 * SPOTLIGHT_FIXTURE_FILE (hors production uniquement) permet de vérifier le
 * rendu peuplé avec des données fictives signalées comme telles à l'écran.
 */
export async function getSpotlightProfiles(): Promise<{ profiles: SpotlightProfile[]; fixture: boolean }> {
  const file = process.env.SPOTLIGHT_FIXTURE_FILE
  if (process.env.NODE_ENV === "production" || !file) return { profiles: [], fixture: false }
  const { readFile } = await import("node:fs/promises")
  return { profiles: JSON.parse(await readFile(/* turbopackIgnore: true */ file, "utf8")) as SpotlightProfile[], fixture: true }
}
