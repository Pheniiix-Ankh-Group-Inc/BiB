import { getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"

/** 404 des pages publiques : rendue dans le gabarit (menu + pied de page). */
export default async function PublicNotFound() {
  const t = await getTranslations("Site.notFound")
  const p = await getTranslations("Site.pages.items")
  return (
    <main className="bx-open bx-stack" style={{ minHeight: "70svh", justifyContent: "center" }}>
      <p className="bx-eyebrow">404</p>
      <h1 className="bx-h1">{t("title")}</h1>
      <p className="bx-lede">{t("text")}</p>
      <div className="bx-actions">
        <Link href="/" className="ed-btn ed-btn-dark">{t("home")}</Link>
        <Link href="/evenements" className="bx-link">{t("events")}</Link>
        <Link href="/state_of_bib" className="bx-link">State of BIB</Link>
        <Link href="/contact" className="bx-link">{p("contact.title")}</Link>
      </div>
    </main>
  )
}
