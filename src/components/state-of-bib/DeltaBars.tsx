/**
 * Écart relatif en barre divergente : hausse à droite (pleine), baisse à
 * gauche (cernée). La forme suit le signe, pas la couleur seule ; la valeur
 * est toujours écrite à côté.
 */
export function DeltaBar({ relative, max }: { relative: number | null; max: number }) {
  if (relative == null) return null
  const width = `${(Math.abs(relative) / max) * 50}%`
  return (
    <span className="sob-delta-track" aria-hidden="true">
      {relative !== 0 && <span className={relative > 0 ? "sob-delta-bar up" : "sob-delta-bar down"} style={relative > 0 ? { left: "50%", width } : { right: "50%", width }} />}
    </span>
  )
}
