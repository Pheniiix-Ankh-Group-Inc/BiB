import type { CSSProperties, ReactNode } from "react"
import { getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"

/** Placement dans .bx-grid : colonnes desktop (12), tablette (6), mobile (4). */
export const at = (d: string, t = "1 / -1", m = "1 / -1") => ({ "--d": d, "--t": t, "--m": m }) as CSSProperties

/** Fil d'Ariane ; le dernier élément, sans lien, est la page courante. */
export async function Crumbs({ locale, items }: { locale: string; items: { label: string; href?: string }[] }) {
  const t = await getTranslations({ locale, namespace: "Pub.common" })
  return (
    <nav aria-label={t("breadcrumb")}>
      <ol className="bx-crumbs">
        <li><Link href="/">{t("home")}</Link></li>
        {items.map((i) => (
          <li key={i.label}>{i.href ? <Link href={i.href}>{i.label}</Link> : <span aria-current="page">{i.label}</span>}</li>
        ))}
      </ol>
    </nav>
  )
}

/**
 * Ouverture typographique : grand titre à gauche, chapeau décalé à droite.
 * `title` accepte la mise en italique <em> des messages du dépôt.
 */
export function PageOpen({ title, lede, small = false, children }: { title: string; lede?: string; small?: boolean; children?: ReactNode }) {
  return (
    <section className="bx-open bx-grid" style={{ alignItems: "end" }}>
      <h1 className={small ? "bx-h1 bx-h1-md" : "bx-h1"} style={at("1 / span 11")} dangerouslySetInnerHTML={{ __html: title }} />
      {(lede || children) && (
        <div className="bx-stack" style={at("7 / span 6", "2 / -1")}>
          {lede && <p className="bx-lede">{lede}</p>}
          {children}
        </div>
      )}
    </section>
  )
}
